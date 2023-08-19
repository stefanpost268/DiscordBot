import { ButtonInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
const { exec } = require('child_process');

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
