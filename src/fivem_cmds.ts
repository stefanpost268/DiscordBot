import { ButtonInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
const { exec } = require('child_process');
import { HasConfigFile, GetConfigFile } from "../Service/ConfigService"
import { IFivemConfig } from "../Interfaces/IFivemConfig";

export interface FivemPath { [key: string]: string }

export async function StartFiveMServer(BtnName : string, interaction : ButtonInteraction) {
   // check if there is a config
  if(!HasConfigFile("fivem")) {
    interaction.editReply(trans('config:config-not-found').replace(':name', "fivem")); return;
  }

  const CONFIG = GetConfigFile<IFivemConfig>("fivem");
  if(!("servers" in CONFIG)) { interaction.editReply(trans('fivem:no-servers-found')); return; }

  const FiveMPath: FivemPath = CONFIG.servers as FivemPath;

  // check if FXServer server is running.
  BtnName = BtnName.replace('fivem-', ''); // remove fivem- from button name
  const find = require('find-process')
  const t = await find('name', 'FXServer.exe', true);
  if(t.length > 0) { interaction.reply({content: trans("fivem:already-running")}); return }
  
  // check if server is defined.
  const fs: any = require('fs'); // file system
  if(FiveMPath[BtnName] == undefined) { interaction.reply({content: trans("fivem:not-found"), ephemeral: true }); return }
  if(!fs.existsSync(FiveMPath[BtnName])) { interaction.reply({content: trans("fivem:not-found"), ephemeral: true }); return } // check route
  else {
    interaction.reply({content: trans("fivem:server-start").replace(':server', BtnName)})
  }
  
  // start server.
  var myShellScript = exec('start.sh', {cwd: FiveMPath[BtnName]});
  myShellScript.on('exit', function() {
    interaction.followUp({content: trans("fivem:server-offline").replace(':server', BtnName)});
  });
}
