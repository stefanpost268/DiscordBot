import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
const Servers = require('../servers.json');
const { exec } = require('child_process');

interface FiveMPath { [key: string]: string }
const FiveMPath: FiveMPath = Servers.fivem;
const FiveMServerNames = Object.keys(FiveMPath);

export async function StartFiveMServer(BtnName : string, message : any) {
    // check if fivem server is already running.
    BtnName = BtnName.replace('fivem-', ''); // remove mc- from button name
    const find = require('find-process')
    const t = await find('name', 'FXServer.exe', true);
    if(t.length > 0) { message.reply({content: "FiveM server already running, stop server to start a new one"}); return }
    const fs: any = require('fs');// file system
    if(FiveMPath[BtnName] == undefined) { message.reply({content:'Could find server path, please change server.json'}); return }
    if(!fs.existsSync(FiveMPath[BtnName])) { message.reply('route for FiveM server is not found, please change route in servers.json'); return } // check route
    else {message.reply({content:'starting '+BtnName})}
    var myShellScript = exec('start.bat', {cwd: FiveMPath[BtnName]});
    myShellScript.on('exit', function() {
        console.log(BtnName+' FiveM server offline!')
    });
}

export async function SelectFiveMServer(message: any) {
    // check if servers available or max is exceeded.
    if(FiveMServerNames.length === 0) { message.reply({content: "No Minecraft servers found, please change minecraft_servers.json"}); return }
    if(FiveMServerNames.length > 5) { message.reply({content: "Mc Servers Exceeded (MAX 5), please change minecraft_servers.json"}); return }
    const Embed = {
        color: 6111187,
        fields: [
            {
                name: "FiveM Server Selector",
                value:'Please select a FiveM server',
                inline: true
            }
        ],
        thumbnail: {
            url: 'https://logos-world.net/wp-content/uploads/2021/03/FiveM-Logo.png',
        },
    };

    const row = new ActionRowBuilder();FiveMServerNames
    FiveMServerNames.forEach(key => {
        row.addComponents(
            new ButtonBuilder()
            .setCustomId('fivem-'+key)
            .setLabel(key)
            .setStyle(ButtonStyle.Primary)
        )
    });

    message.reply({embeds: [Embed], components: [row]})
}

export async function StopFiveMServer(message: any) {
    message.reply({content: "Stopping FiveM server..."})

    exec('tasklist | findstr "FXServer.exe"', (err: unknown, stdout: string, stderr: unknown) => {
        if (err) { console.error(err); return; }

        // Parse the PID from the tasklist output
        const pid = stdout.split(/\s+/)[1];
      
        if (pid) {
          // Use the PID to terminate the process gracefully
          exec(`taskkill /pid ${pid} /f`, (err: unknown, stdout: string, stderr: unknown) => {
            if (err) { console.error(err); return; }
            console.log(`FXServer process with PID ${pid} terminated gracefully.`);
            message.reply({content: "FiveM server stopped"}); return;
          });
        } else {
          message.reply({content: "FiveM server not found"}); return;
        }
      });
}