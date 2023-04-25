import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
const Servers = require('../servers.json');

interface McPath { [key: string]: string }
const MinecraftPath: McPath = Servers.mc;

const McServerNames = Object.keys(MinecraftPath);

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
        message.reply(trans('minecraft:starting-server').replace(':server', BtnName))
    }
    var exec = require('child_process').exec; // get terminal
    var myShellScript = exec('start.bat', {cwd: MinecraftPath[BtnName]});
    // on server shutdown.
    myShellScript.on('exit', function() {
        console.log(BtnName+' server offline!')
        BackupSurvival(message, BtnName, fs)
    })
}

export async function SelectMcServer(message: any, GetStorage:any, trans: (key: string) => string) {
    // check if servers available or max is exceeded.
    if(McServerNames.length === 0) { message.reply(trans('minecraft:no-servers-found')); return }
    if(McServerNames.length > 5) { message.reply(trans('minecraft:max-servers-defined')); return }
    // check if required storage is available.
    const storage = await GetStorage;
    let bool = false;
    Object.keys(storage).forEach(value => { 
        const check = storage[value].free.replace(' GB', '')
        if(check < 10) { bool = true }
    })

    if(bool) { 
        message.reply(trans('server:low-disk-space').replace(':amount', '10GB')); 
        return; 
    }

    const Embed = {
        color: 6111187,
        fields: [
            {
                name: trans('minecraft:mc-server-selector-title'),
                value: trans('minecraft:mc-server-selector-description'),
                inline: true
            }
        ],
        thumbnail: {
            url: 'https://modcombo.com/uploads/2021/5/minecraft-logo.png',
        },
    };

    const row = new ActionRowBuilder();
    McServerNames.forEach(key => {
        row.addComponents(
            new ButtonBuilder()
            .setCustomId('mc-'+key)
            .setLabel(key)
            .setStyle(ButtonStyle.Primary)
        )
    });

    message.reply({embeds: [Embed], components: [row]})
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