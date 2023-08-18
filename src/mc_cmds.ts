import { Storage } from "./diskspace";

interface McPath { [key: string]: string }

const MinecraftPath: McPath = require('../config/minecraft.json').servers;

export async function StartSurvival(BtnName : string, message : any, trans: (key: string) => string) {
    // check if there is already a mc server running.
    BtnName = BtnName.replace('mc-', ''); // remove mc- from button name
    const find = require('find-process')
    const t = await find('name', 'java', true);
    if(t.length > 0) { message.reply(trans('minecraft:server-already-running')); return }
    // start survival 
    const fs: any = require('fs');
    if (
        MinecraftPath[BtnName] == undefined ||
        !fs.existsSync(MinecraftPath[BtnName])
    ) { 
        message.reply(trans('minecraft:cant-find-server-file')); return ;
    }
    else {
        message.reply(trans('minecraft:starting-ser!startver').replace(':server', BtnName))
    }
    var exec = require('child_process').exec; // get terminal
    var myShellScript = exec('start.bat', {cwd: MinecraftPath[BtnName]});
    // on server shutdown.
    myShellScript.on('exit', function() {
        console.log(BtnName+' server offline!')
        BackupSurvival(message, BtnName, fs)
    })
}

export async function StopSurvival(message: any, trans: (key: string) => string) {
    const find = require('find-process')
    const t = await find('name', 'java', true);
    if(t.length === 0) { message.reply(trans('minecraft:no-server-running')); return }
    else {
        t.forEach((value: any) => {
            if(value.name === 'java.exe') {
                var exec = require('child_process').exec; // get terminal
                var myShellScript = exec('taskkill /F /PID '+value.pid);
            }
        });
        message.reply(trans('minecraft:stop-server'))
    }
}

/**
 * Check if disk drives have enough space to run the server.
 */
export function HasEnoughDiskspace(storage: Storage): boolean {
    for (const value of Object.keys(storage)) {
        const check = parseFloat(storage[value].free.replace(' GB', '')); // Convert to a number
        
        if (check < 10) {
          return false;
        }
    }

    return true;
}

function BackupSurvival(message:any, BtnName: string, fs:any) {
    if(!fs.existsSync(process.env.MCBackupRoute)) { 
        console.log('route for backup is not found, please change route in env'); return 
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

    output.on('close', () => { // on complete event
        console.log('Backup have been made succesfully!')
    });

    archive.on('error', (err : string) => { // return error event
       console.log(err)
    });

    archive.pipe(output);
    archive.directory(MinecraftPath[BtnName], false); // select folder you want to zip
    archive.finalize();
}