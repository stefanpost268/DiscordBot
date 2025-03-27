import { LangInt } from "./utils/Language";
import { Storage } from "./diskspace";
import { GetConfigFile } from "../Service/ConfigService"
import { IMinecraftConfig} from "../Interfaces/IMinecraftConfig";

/**
 * @deprecated replaced by IMinecraftConfig
 */
export interface McPath { [key: string]: string }

/**
 * @deprecated No longer supported.
 * @param BtnName 
 * @param fs 
 * @param trans 
 * @returns 
 */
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