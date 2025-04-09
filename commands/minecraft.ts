import { SlashCommandBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
import { GetConfigFile } from "../Service/ConfigService"
import { Docker as DockerHelper } from "../Helper/Docker";
import Docker from "dockerode";
import { IMinecraftServerConfig } from "../Interfaces/IMinecraftServerConfig";

const docker = new Docker();

module.exports = {
    data: async () => {
        const desc = await trans("commands:minecraft");
        const descStart = await trans("commands:minecraft-start");
        const serverOptions = Object.keys(await GetConfigFile<IMinecraftServerConfig>("minecraft-servers")).map((server) => ({
            name: server,
            value: server
        }));

        return new SlashCommandBuilder()
        .setName("minecraft")
        .setDescription(desc)
        .addSubcommand((group) =>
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
            return await StatusServer(interaction, serverName);
        }

        interaction.editReply("Action not found.")
    }
}

async function startServer(interaction: ChatInputCommandInteraction, serverName: string) {
    const docker = new DockerHelper();
        
    try {
        await docker.LoadContainer(serverName);
    } catch (error) {
        interaction.editReply("An error occurred while trying to start the server.");
        return;
    }

    if(docker.Container().isRunning()) {
        interaction.editReply(trans("minecraft:server-already-running"));
        return;
    }

    const result = docker.Container().start();

    result.catch(() => interaction.editReply("An error occurred while trying to start the server."));

    interaction.editReply(trans("minecraft:starting-server").replace(':server', serverName));
}

async function stopServer(interaction: ChatInputCommandInteraction, serverName: string) {
    const shutdownTimer = 25;
    let docker = new DockerHelper();

    try {
        await docker.LoadContainer(serverName);
    } catch(error) {
        interaction.editReply("An error occurred while trying to stop the server.");
        return;
    }

    if(!docker.Container().isRunning()) {
        interaction.editReply(trans("minecraft:server-already-running"));
        return;
    }

    interaction.editReply(trans("minecraft:stop-server").replace(':server', serverName));
    docker.Container().runInContainer("say " + 
        trans("minecraft:stop-server-rcon")
        .replace(":seconds", shutdownTimer.toString())
        .replace(":user", interaction.user.username)
    );
    
    setTimeout(() => {docker.Container().runInContainer('stop'); }, (shutdownTimer * 1000));
}

async function restartServer(interaction: ChatInputCommandInteraction, serverName: string) {
    let docker = new DockerHelper();

    try {
        await docker.LoadContainer(serverName);
    } catch(error) {
        interaction.editReply("An error occurred while trying to restart the server.");
        return;
    }

    const result = docker.Container().restart()

    result.catch(() => interaction.editReply("An error occurred while trying to restart the server."));

    interaction.editReply(trans("minecraft:restart-server").replace(':server', serverName));
}

async function StatusServer(interaction: ChatInputCommandInteraction, serverName: string) {
    let docker = new DockerHelper();

    try {
        await docker.LoadContainer(serverName);
    } catch(error: unknown) {
        if (typeof error === "string" && error.includes("No such container")) {
            interaction.editReply(`The container "${serverName}" does not exist. Please check the server name.`);
        } else {
            interaction.editReply("An error occurred while trying to load the server container.");
        }
        return;
    }

    let embedFields = "";
    const status = docker.Container().isRunning();
    embedFields += "***"+trans('minecraft:server-status').replace(":server", serverName) + "***\n";
    embedFields += trans('minecraft:server-status-' + (status ? "running" : "offline")) + "\n\n";

    embedFields += "***" + trans('minecraft:server-started-at') + "***\n";
    embedFields += docker.Container().startDate() + "\n\n";

    if (!docker.Container().isRunning()) {
        embedFields += "***"+ trans('minecraft:server-stopped-at') + "***\n";
        embedFields += docker.Container().stopDate() + "\n\n";
    }

    embedFields += "***" + trans('minecraft:server-runtime') + "***\n";
    embedFields += docker.Container().runTime() + " " + trans("server:seconds") + "\n\n";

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