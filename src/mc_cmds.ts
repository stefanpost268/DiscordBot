import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
const Servers = require('../servers.json');

interface McPath { [key: string]: string }
const MinecraftPath: McPath = Servers.mc;

const McServerNames = Object.keys(MinecraftPath);

export async function StartSurvival(BtnName : string, message : any) {
    // check if there is already a mc server running.
    BtnName = BtnName.replace('mc-', ''); // remove mc- from button name
    const find = require('find-process')
    const t = await find('name', 'java', true);
    if(t.length > 0) { message.reply({content: "Mc server already running, stop server to start a new one"}); return }
    // start survival 
    const fs: any = require('fs');// file system
    if(MinecraftPath[BtnName] == undefined) { message.reply({content:'Could find server path, please change server.json'}); return }
    if(!fs.existsSync(MinecraftPath[BtnName])) { message.reply('route for mc survival is not found, please change route in servers.json'); return } // check route
    else {message.reply({content:'starting '+BtnName})}
    var exec = require('child_process').exec; // get terminal
    var myShellScript = exec('start.bat', {cwd: MinecraftPath[BtnName]});
    // on server shutdown.
    myShellScript.on('exit', function() {
        console.log(BtnName+' server offline!')
        BackupSurvival(message, BtnName, fs)
    })
}

export async function SelectMcServer(message: any, GetStorage:any) {
    // check if servers available or max is exceeded.
    if(McServerNames.length === 0) { message.reply({content: "No Minecraft servers found, please change minecraft_servers.json"}); return }
    if(McServerNames.length > 5) { message.reply({content: "Mc Servers Exceeded (MAX 5), please change minecraft_servers.json"}); return }
    // check if required storage is available.
    const storage = await GetStorage;
    let bool = false;
    Object.keys(storage).forEach(value => { 
        const check = storage[value].free.replace(' GB', '')
        if(check < 10) { bool = true }
    })
    if(bool) { message.reply({content: "Servers Storage Under 10GB, please contact admin!"}); return }
    const Embed = {
        color: 6111187,
        fields: [
            {
                name: "Minecraft Server Selector",
                value:'Please select a minecraft server',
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

export async function StopSurvival(message: any) {
    const find = require('find-process')
    const t = await find('name', 'java', true);
    if(t.length === 0) { message.reply({content: "No Mc server running"}); return }
    else {
        t.forEach((value: any) => {
            if(value.name === 'java.exe') {
                var exec = require('child_process').exec; // get terminal
                var myShellScript = exec('taskkill /F /PID '+value.pid);
            }
        });
        message.reply({content: "Stopping server!"})
    }
}

function BackupSurvival(message:any, BtnName: string, fs:any) {
    console.log('Creating Backup')
    if(!fs.existsSync(process.env.MCBackupRoute)) { console.log('route for backup is not found, please change route in env'); return } // check route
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