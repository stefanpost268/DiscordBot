import { ChatInputCommandInteraction } from 'discord.js';


export interface Storage {
    [drive: string]: {
        free: string;
        size: string;
    };
}

/**
 *  Function will get storage info from selected env.StorageDisks options.
 * @param interaction returns message to user.
 * @param binaire Formats disk size from bytes to selected option.
 * @returns 
 */
export async function GetStorage(interaction: ChatInputCommandInteraction, trans: (key: string) => string, binaire: string): Promise<Storage | false> {
    // Selected drives in environment.
    const drives = await GetDriveNames();
    if(typeof drives === "string") { interaction.editReply(drives); return false; }
    const diskspace = require('check-disk-space').default

    let list: any = {}
    for(let i=0; i < drives.length; i++) {
        const disk = diskspace(drives[i])
        .catch((error : string) => {
            console.error(error);
            return false;
        })
        
        list[drives[i]] = await disk; // add to disk list
        if(list[drives[i]].free === undefined) {
            interaction.editReply(trans('storage:no-drive-found').replace(':drive', drives[i])); return false;
        }
        list[drives[i]].free = BinairFormat(list[drives[i]].free, binaire)
        list[drives[i]].size = BinairFormat(list[drives[i]].size, binaire)
        delete list[drives[i]].diskPath // remove disk path
    }

    return list
}

function GetDriveNames(): Promise<Array<string>> {
    return new Promise((resolve, reject) => {
        let drives: Array<string> = [];
        if(process.env.StorageDisks !== undefined) {
            drives = process.env.StorageDisks.split("|")
        }

        if(drives.length < 1) {
            reject("storage:no-drives-specified"); return false;
        }

        resolve(drives)
    })
}

/**
 * Function will format the disk space from bytes to selected format.
 * @param byte Integer --> Disk size in bytes.
 * @param binaire String --> Formats disk size from bytes to selected option.
 * @returns 
 */
function BinairFormat(byte: any, binaire: string) {
    const units = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    let b = 0;
    if(binaire === 'auto') { // auto format size
        let l = 0, n = parseInt(byte, 10) || 0;
            while(n >= 1024 && ++l){
                n = n/1024;
            }
        return(n.toFixed(n < 10 && l > 0 ? 1 : 0) + ' ' + units[l]);
    }

    // check what format you want and return key value;
    for(var i=0; i < units.length; i++) {
        if(units[i] === binaire) {b = i;}
    }

    // shrink data size from bytes to selected format.
    let l = 0, n = parseInt(byte, 10) || 0;
    while(l !== b){
        n = n/1024
        l++
    }
    return(n.toFixed(n < 10 && l > 0 ? 1 : 0) + ' ' + units[l])
}