import { ButtonInteraction } from "discord.js";
import { LangInt } from "./utils/Language";
import { Storage } from "./diskspace";
import { HasConfigFile, GetConfigFile } from "../Service/ConfigService"
import fs from 'fs';

export interface McPath { [key: string]: string }

export async function StartSurvival(BtnName : string, interaction : ButtonInteraction, trans: LangInt) {
    // check if there is a config
    if(!HasConfigFile("minecraft")) {
        interaction.editReply(trans('config:config-not-found').replace(':name', "minecraft")); return;
    }

    const CONFIG = GetConfigFile("minecraft");
    if(!("servers" in CONFIG)) { interaction.editReply(trans('minecraft:no-servers-found')); return; }

    const MinecraftPath: McPath = CONFIG.servers as McPath;

    // check if there is already a mc server running.
    BtnName = BtnName.replace('mc-', ''); // remove mc- from button name
    const find = require('find-process')
    const t = await find('name', 'java', true);
    if(t.length > 0) {
        interaction.reply({ content: trans('minecraft:server-already-running'), ephemeral: true}); return
    }
    
    // check if server file exist
    const DIR_FILES = fs.readdirSync(MinecraftPath[BtnName]); // get all files in server folder

    if (MinecraftPath[BtnName] == undefined || !fs.existsSync(MinecraftPath[BtnName])) { 
        interaction.reply(trans('minecraft:cant-find-server-file')); return ;
    } else if (!DIR_FILES.includes('start.sh')) {
        interaction.reply(trans('minecraft:cant-find-start-sh')); return ;
    } else {
        interaction.reply(trans('minecraft:starting-server').replace(':server', BtnName))
    }

    // start survival 
    var { spawn } = require('child_process'); // get terminal

    const myShellScript = spawn('sh', ['start.sh'], {cwd: MinecraftPath[BtnName]});

    // on server shutdown.
    myShellScript.on('exit', function() {
        interaction.followUp(trans("minecraft:server-offline").replace(':server', BtnName));
        
        BackupSurvival(BtnName, fs, trans)
        .then((message: string) => {
            interaction.followUp(message);
        })
        .catch((err: string) => {
            console.log(err);
            interaction.followUp(err);
        });
    })
}

async function BackupSurvival(BtnName: string, fs: any, trans: LangInt): Promise<string> {
    return new Promise((resolve, reject) => {

        const CONFIG = GetConfigFile("minecraft");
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