import { SlashCommandBuilder, ChatInputCommandInteraction, ActionRowBuilder, ButtonBuilder, ButtonStyle, ActionRowData } from "discord.js";
import { trans } from "../src/utils/Language";
import { HasEnoughDiskspace } from "../src/mc_cmds";
import { GetStorage } from "../src/diskspace";

interface McPath { [key: string]: string }

module.exports = {
  data: new SlashCommandBuilder()
    .setName("start-mc")
    .setDescription(trans("commands:mc-start")),
  async execute(interaction: any) {
    await interaction.deferReply({ ephemeral: false });

    const MinecraftPath: McPath = require('../config/minecraft.json').servers;
    const McServerNames = Object.keys(MinecraftPath);

    if(McServerNames.length === 0) { interaction.editReply(trans('minecraft:no-servers-found')); return }
    if(McServerNames.length > 5) { interaction.editReply(trans('minecraft:max-servers-defined')); return }

    const storage = await GetStorage(interaction, trans, "GB");
    if(storage === false) return;

    if(!HasEnoughDiskspace(storage)) {
      interaction.editReply(trans('server:low-disk-space').replace(':amount', '10GB'));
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

    interaction.editReply({embeds: [Embed], components: [row]})
  }
};
