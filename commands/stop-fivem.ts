import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";

module.exports = {
  data: async () => {
    const desc = await trans("commands:fivem-stop");
    return new SlashCommandBuilder()
    .setName("stop-fivem")
    .setDescription(desc)
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });
    const find = require('find-process')
    const t = await find('name', 'FXServer', true);

    if(t.length === 0) { interaction.editReply({ content: trans('fivem:no-server-running')}); return }
    else {
        t.forEach((value: any) => {
            if(value.name === 'FXServer.exe') {
                var exec = require('child_process').exec; // get terminal
                var myShellScript = exec('taskkill /F /PID '+value.pid);
            }
        });
        interaction.editReply(trans('fivem:stop-server'))
    }
  }
};