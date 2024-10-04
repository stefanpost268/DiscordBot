import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import { HasConfigFile, GetConfigFile } from "../Service/ConfigService"
import { HasEnoughDiskspace, McPath } from "../src/mc_cmds";
import { trans } from "../src/utils/Language";
import { GetStorage } from "../src/diskspace";

module.exports = {
  data: async () => {
    const desc = await trans("commands:mc-start");
    return new SlashCommandBuilder()
    .setName("start-mc")
    .setDescription(desc)
  },
  async execute(interaction: any) {
    await interaction.deferReply({ ephemeral: true });
    
    if(!HasConfigFile("minecraft")) {
      interaction.editReply(trans('config:config-not-found').replace(':name', "minecraft")); return;
    }

    const CONFIG = GetConfigFile("minecraft");
    if(!("servers" in CONFIG)) { interaction.editReply(trans('minecraft:no-servers-found')); return; }
    
    const MinecraftPath: McPath = CONFIG.servers as McPath;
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
            .setCustomId('mc-start-'+key)
            .setLabel(key)
            .setStyle(ButtonStyle.Primary)
        )
    });

    interaction.editReply({embeds: [Embed], components: [row]})
  }
};
