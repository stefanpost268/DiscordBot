import { SlashCommandBuilder } from "discord.js";
import { trans } from "../src/utils/Language";

module.exports = {
  data: async () => {
    const desc = await trans("commands:mc-stop");
    return new SlashCommandBuilder()
    .setName("stop-mc")
    .setDescription(desc)
  },
  async execute(interaction: any) {
    const find = require('find-process')
    const t = await find('name', 'java', true);
    if(t.length === 0) { interaction.reply({ content: trans('minecraft:no-server-running'), ephemeral: true}); return }
    else {
        t.forEach((value: any) => {
            if(value.name === 'java.exe') {
                var exec = require('child_process').exec; // get terminal
                var myShellScript = exec('taskkill /F /PID '+value.pid);
            }
        });
        interaction.reply(trans('minecraft:stop-server'))
    }
  }
};
