import { ButtonInteraction } from "discord.js";
const { exec } = require('child_process');
import { trans } from "../src/utils/Language";

export interface FiveMPathInt { [key: string]: string }
export const FiveMPath: FiveMPathInt = require('../config/fivem.json').servers;
export const FiveMServerNames = Object.keys(FiveMPath);

export async function StartFiveMServer(BtnName : string, interaction : ButtonInteraction) {
    BtnName = BtnName.replace('fivem-', ''); // remove mc- from button name
    const find = require('find-process')
    const t = await find('name', 'FXServer.exe', true);
    if(t.length > 0) { interaction.reply({content: trans("fivem:already-running")}); return }
    const fs: any = require('fs'); // file system
    
    if(FiveMPath[BtnName] == undefined) { interaction.reply({content: trans("fivem:not-found")}); return }
    if(!fs.existsSync(FiveMPath[BtnName])) { interaction.reply({content: trans("fivem:not-found")}); return } // check route
    else {
      interaction.reply({content: trans("fivem:server-start").replace(':server', BtnName)})
    }
    
    var myShellScript = exec('start.bat', {cwd: FiveMPath[BtnName]});
    myShellScript.on('exit', function() {
      interaction.followUp({content: trans("fivem:server-offline").replace(':server', BtnName)});
    });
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