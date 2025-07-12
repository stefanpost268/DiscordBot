import { SlashCommandBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
import { GetConfigFile } from "../Service/ConfigService"
import BackupService from "../Service/BackupService";
import Docker  from "dockerode";
import { ChildProcess, spawn as childSpawn } from "child_process";

import { IMinecraftServerConfig } from "../Interfaces/IMinecraftServerConfig";

const docker = new Docker();

module.exports = {
    data: async () => {
        const desc = await trans("commands:minecraft");
        const descStart = await trans("commands:minecraft-start");

        const command = new SlashCommandBuilder()
            .setName("minecraft")
            .setDescription(desc);

        let serverOptions: { name: string, value: string }[] = [];

        try {
            serverOptions = Object.keys(await GetConfigFile<IMinecraftServerConfig>("minecraft-servers")).map((server) => ({
                name: server,
                value: server
            }));
        } catch (error) {
            console.log("There are no minecraft servers configured, skipping...");
        }

        if(serverOptions.length === 0) return command; // No servers configured, return empty command

        command.addSubcommand((group) =>
            group
            .setName("start")
            .setDescription(descStart)
            .addStringOption((option) =>
                option
                .setName("minecraft-server")
                .setDescription("Select the minecraft server to start")
                .addChoices(serverOptions)
                .setRequired(true)
            )
        )
        .addSubcommand((group) => 
            group
            .setName("restart")
            .setDescription("Restart a minecraft server")
            .addStringOption((option) =>
                option
                .setName("minecraft-server")
                .setDescription("Select the minecraft server to restart")
                .addChoices(serverOptions)
                .setRequired(true)
            )
        )
        .addSubcommand((group) =>
            group
            .setName("stop")
            .setDescription("Stop a minecraft server")
            .addStringOption((option) =>
                option
                .setName("minecraft-server")
                .setDescription("Select the minecraft server to stop")
                .addChoices(serverOptions)
                .setRequired(true)
            )
        )
        .addSubcommand((group) =>
            group
            .setName("status")
            .setDescription("Get the status of a minecraft server")
            .addStringOption((option) =>
                option
                .setName("minecraft-server")
                .setDescription("Select the minecraft server to check the status")
                .addChoices(serverOptions)
                .setRequired(true)
            )
        );

        return command;
    },
    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const serverName = interaction.options.getString("minecraft-server");
        if(serverName === null || serverName === undefined) {
            interaction.editReply("Please select a server to start.");
            return;
        }
        const subcommand = interaction.options.getSubcommand();

        if(subcommand === "start") {
            return await startServer(interaction, serverName);
        }

        if(subcommand === "stop") {
            return await stopServer(interaction, serverName);
        }

        if(subcommand == "restart") {
            return await restartServer(interaction, serverName);
        }

        if(subcommand == "status") {
            return await statusServer(interaction, serverName);
        }

        interaction.editReply("Action not found.")
    }
}

async function startServer(interaction: ChatInputCommandInteraction, serverName: string) {
    const service = docker.getService("minecraft_" + serverName);


    let serviceInfo;
    try {
        serviceInfo = await service.inspect();
    } catch (error) {
        await interaction.editReply("Service information could not be retrieved.");
        console.error("Service inspection failed:", error);
        return;
    }

    if (!serviceInfo || !serviceInfo.Spec) {
        await interaction.editReply("Service information is incomplete.");
        return;
    }

    const tasks = await docker.listTasks({ filters: { service: [serviceInfo.ID] } });

    const task = tasks.find(
        task => task.DesiredState === "running" && task.Status.State === "running"
    );

    const activeReplicas = tasks.filter(
        task => task.DesiredState === "running" && task.Status.State === "running"
    ).length;

    const replicas = serviceInfo.Spec.Mode.Replicated?.Replicas ?? 0;

    if (replicas > 0 && activeReplicas === 0) {
        await interaction.editReply(
            `The server "${serverName}" appears to have crashed. \n` +
            `Please use the minecraft restart command to resolve this issue.`
        );
        return;
    }

    if (task) {
        await interaction.editReply("The server is already running.");
        return;
    }

    interaction.editReply("Starting server " + serverName + "...");
    const currentSpec = serviceInfo.Spec;

    try {
        if (currentSpec.Mode.Replicated) {
            currentSpec.Mode.Replicated.Replicas = 1;
        } else {
            throw new Error("Service is not in replicated mode.");
        }

        await service.update({...currentSpec, version: serviceInfo.Version.Index});

        await interaction.editReply(`Server ${serverName} has started!`);
    } catch (error) {
        console.error("Error scaling service:", error);
        await interaction.editReply("An error occurred while starting the server.");
    }
}

async function stopServer(interaction: ChatInputCommandInteraction, serverName: string) {
    const service = docker.getService("minecraft_" + serverName);
    
    let serviceInfo;
    try {
        serviceInfo = await service.inspect();
    } catch (error) {
        await interaction.editReply("Service information could not be retrieved.");
        console.error("Service inspection failed:", error);
        return;
    }

    if (!serviceInfo || !serviceInfo.Spec) {
        await interaction.editReply("Service information is incomplete.");
        return;
    }

    const replicas = serviceInfo.Spec.Mode.Replicated?.Replicas ?? 0;

    const tasks = await docker.listTasks({ filters: { service: [serviceInfo.ID] } });

    const activeReplicas = tasks.filter(
        task => task.DesiredState === "running" && task.Status.State === "running"
    ).length;

    if (replicas > 0 && activeReplicas === 0) {
        await interaction.editReply(
            `The server "${serverName}" appears to have crashed. \n` +
            `Please use the minecraft restart command to resolve this issue.`
        );
        return;
    }

    if (!tasks.some(task => task.DesiredState === "running" && task.Status.State === "running")) {
        await interaction.editReply("The server is not running.");
        return;
    }

    interaction.editReply("Stopping server " + serverName + "...");

    const dockerServiceScale: ChildProcess = childSpawn('docker', ['service', 'scale', `${"minecraft_" + serverName}=0`]);

    dockerServiceScale.stderr!.on('data', (data) => {
        console.error(`stderr: ${data}`);
    });

    dockerServiceScale.on('close', async (code) => {
        if (code === 0) {
            interaction.editReply(`Server ${serverName} has been stopped successfully.`);

            const backupService = BackupService.getInstance();
            if(!await backupService.isBackupLocationConfigured()) return;

            const config = await GetConfigFile<IMinecraftServerConfig>("minecraft-servers");
            const serverConfig = config[serverName];

            const result = await backupService.BackupFolder(serverConfig.path, serverName);
            if(result) {
                interaction.editReply(`Server ${serverName} has been stopped and backed up successfully.`);
            } else {
                interaction.editReply(`Server ${serverName} has been stopped but backup failed.`);
            }
        } else {
            interaction.editReply("An error occurred while stopping the server.");
        }
    });
}

async function restartServer(interaction: ChatInputCommandInteraction, serverName: string) {
    const service = docker.getService("minecraft_" + serverName);

    let serviceInfo;
    try {
        serviceInfo = await service.inspect();
    } catch (error) {
        await interaction.editReply("Service information could not be retrieved.");
        console.error("Service inspection failed:", error);
        return;
    }

    if (!serviceInfo || !serviceInfo.Spec) {
        await interaction.editReply("Service information is incomplete.");
        return;
    }

    interaction.editReply(`Restarting server ${serverName}...`);

    const scaleDown = childSpawn('docker', ['service', 'scale', `${"minecraft_" + serverName}=0`]);

    scaleDown.stderr!.on('data', (data) => {
        console.error(`stderr (scale down): ${data}`);
    });

    scaleDown.on('close', async (code) => {
        if (code !== 0) {
            interaction.editReply("An error occurred while stopping the server.");
            return;
        }

        setTimeout(() => {
            const scaleUp = childSpawn('docker', ['service', 'scale', `${"minecraft_" + serverName}=1`]);

            scaleUp.stderr!.on('data', (data) => {
                console.error(`stderr (scale up): ${data}`);
            });

            scaleUp.on('close', (code) => {
                if (code === 0) {
                    interaction.editReply(`Server ${serverName} has been restarted successfully.`);
                } else {
                    interaction.editReply("An error occurred while starting the server.");
                }
            });
        }, 5000);
    });
}

async function statusServer(interaction: ChatInputCommandInteraction, serverName: string) {
    const service = docker.getService("minecraft_" + serverName);
    const serviceInfo = await service.inspect();

    if (!serviceInfo || !serviceInfo.Spec) {
        await interaction.editReply("Service information could not be retrieved.");
        return;
    }

    const tasks = await docker.listTasks({ filters: { service: [serviceInfo.ID] } });
    
    const task = tasks.find(
        task => task.DesiredState === "running" && task.Status.State === "running"
    );

    let status = false;
    let startDate = "N/A";
    let nodeName = "N/A";

    if (task) {
        status = task.Status.State;
        const isoDate = new Date(task.Status['Timestamp']);

        startDate = isoDate.toLocaleString("nl-NL", {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
        });

        const node = await docker.getNode(task.NodeID).inspect();
        nodeName = node.Description.Hostname;
    }

    let embedFields = "";
    embedFields += "***"+trans('minecraft:server-status').replace(":server", serverName) + "***\n";
    embedFields += trans('minecraft:server-status-' + (status ? "running" : "offline")) + "\n\n";

    embedFields += "***" + trans('minecraft:server-started-at') + "***\n";
    embedFields += startDate + "\n\n";

    embedFields += "***" + trans('minecraft:server-running-on') + "***\n";
    embedFields += nodeName + "\n";
    
    const Embed = {
        color: 6111187,
        fields: [
            { name: "", value: embedFields, inline: true },
        ],
        thumbnail: {
            url: 'https://modcombo.com/uploads/2021/5/minecraft-logo.png',
        },
    };
    
    interaction.editReply({ embeds: [Embed]});
}