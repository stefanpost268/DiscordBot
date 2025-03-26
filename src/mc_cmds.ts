import { ActionRowBuilder, ButtonInteraction, ButtonBuilder, ButtonStyle } from "discord.js";
import { LangInt } from "./utils/Language";
import { Storage } from "./diskspace";
import { GetConfigFile } from "../Service/ConfigService"
import { Docker } from "../Helper/Docker";
import { IMinecraftConfig} from "../Interfaces/IMinecraftConfig";

export interface McPath { [key: string]: string }

export async function StartSurvival(BtnName : string, interaction : ButtonInteraction, trans: LangInt) {
    await interaction.deferReply({ ephemeral: true });

    const name = BtnName.replace('mc-start-', ''); // remove mc-start- from button name
    const docker = new Docker();

    try {
        await docker.LoadContainer(name);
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

    interaction.editReply(trans("minecraft:starting-server").replace(':server', name));
}

export async function StopSurvival(BtnName: string, interaction: ButtonInteraction, trans: LangInt) { 
    await interaction.deferReply({ ephemeral: true });
    const name = BtnName.replace('mc-stop-', '');
    const shutdownTimer = 25;
    let docker = new Docker();

    try {
        await docker.LoadContainer(name);
    } catch(error) {
        interaction.editReply("An error occurred while trying to stop the server.");
        return;
    }

    if(!docker.Container().isRunning()) {
        interaction.editReply(trans("minecraft:server-already-running"));
        return;
    }

    interaction.editReply(trans("minecraft:stop-server").replace(':server', name));
    docker.Container().runInContainer("say " + 
        trans("minecraft:stop-server-rcon")
        .replace(":seconds", shutdownTimer.toString())
        .replace(":user", interaction.user.username)
    );
    
    setTimeout(() => {docker.Container().runInContainer('stop'); }, (shutdownTimer * 1000));
}

export async function RestartSurvival(BtnName: string, interaction: ButtonInteraction, trans: LangInt) {
    await interaction.deferReply({ ephemeral: false });

    const name = BtnName.replace('mc-restart-', '');
    let docker = new Docker();

    try {
        await docker.LoadContainer(name);
    } catch(error) {
        interaction.editReply("An error occurred while trying to restart the server.");
        return;
    }

    const result = docker.Container().restart()

    result.catch(() => interaction.editReply("An error occurred while trying to restart the server."));

    interaction.editReply(trans("minecraft:restart-server").replace(':server', name));
}

export async function StatusSurvival(BtnName: string, interaction: ButtonInteraction, trans: LangInt) {
    await interaction.deferReply({ ephemeral: true });

    const name = BtnName.replace('mc-status-', '');
    let docker = new Docker();

    try {
        await docker.LoadContainer(name);
    } catch(error: unknown) {
        if (typeof error === "string" && error.includes("No such container")) {
            interaction.editReply(`The container "${name}" does not exist. Please check the server name.`);
        } else {
            interaction.editReply("An error occurred while trying to load the server container.");
        }
        return;
    }

    let embedFields = "";
    const status = docker.Container().isRunning();
    embedFields += "***"+trans('minecraft:server-status').replace(":server", name) + "***\n";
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

    const row = new ActionRowBuilder<ButtonBuilder>();
    row.addComponents(
        new ButtonBuilder()
        .setCustomId("mc-start-" + name)
        .setLabel("Start")
        .setStyle(ButtonStyle.Success)
    )

    row.addComponents(
        new ButtonBuilder()
        .setCustomId("mc-restart-" + name)
        .setLabel("Restart")
        .setStyle(ButtonStyle.Primary)
    )

    row.addComponents(
        new ButtonBuilder()
        .setCustomId("mc-stop-" + name)
        .setLabel("Stop")
        .setStyle(ButtonStyle.Danger)
    );

    interaction.editReply({ embeds: [Embed], components: [row]});
}

async function BackupSurvival(BtnName: string, fs: any, trans: LangInt): Promise<string> {
    return new Promise((resolve, reject) => {

        const CONFIG = GetConfigFile<IMinecraftConfig>("minecraft");
        if(!("servers" in CONFIG)) {
             reject(trans('minecraft:no-servers-found')); return;
        }

        const MinecraftPath: McPath = CONFIG.servers as McPath;
        
        if(MinecraftPath !== null) {
            if(!fs.existsSync(process.env.MCBackupRoute)) { 
                reject(trans("minecraft:backup-route-not-found"))
            }
    
            var currentdate = new Date(); 
            var datetime = 
            currentdate.getDate() + "-"
            + (currentdate.getMonth()+1)  + "-" 
            + currentdate.getFullYear() + " "+BtnName+" @"  
            + currentdate.getHours() + "-"  
            + currentdate.getMinutes() + "-" 
            + currentdate.getSeconds();
    
            const archiver = require('archiver'); // load the zipper
            const output = fs.createWriteStream(process.env.MCBackupRoute+'/'+datetime+'.zip');// target direct to export zip to with name.
            const archive = archiver('zip'); // select what type of zip je want
    
            output.on('close', () => {
                resolve(trans("minecraft:backup-created").replace(':server', BtnName));
            });
    
            archive.on('error', (err : string) => {
                console.error(err)
                reject(trans("minecraft:backup-failed").replace(':server', BtnName));
            });
    
            
    
            archive.pipe(output);
            archive.directory(MinecraftPath[BtnName], false); // select folder you want to zip
            archive.finalize();
        } else {
            reject("minecraft config not defined")
        }
        
    });
}

/**
 * Check if disk drives have enough space to run the server.
 */
export function HasEnoughDiskspace(storage: Storage): boolean {
    for (const value of Object.keys(storage)) {
        const check = parseFloat(storage[value].free.replace(' GB', '')); // Convert to a number
        if (check < 10) return false;
    }
    return true;
}