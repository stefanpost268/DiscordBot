import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import { trans } from "../src/utils/Language";
import { FivemPath } from "../src/fivem_cmds";
import { HasConfigFile, GetConfigFile } from "../Service/ConfigService";
import { IFivemConfig } from "../Interfaces/IFivemConfig";

module.exports = {
  data: async () => {
    const desc = await trans("commands:fivem-start");
    return new SlashCommandBuilder()
    .setName("start-fivem")
    .setDescription(desc)
  },
  async execute(interaction: any) {
    await interaction.deferReply({ephemeral: true});

    if(!HasConfigFile("fivem")) {
      interaction.editReply(trans('config:config-not-found').replace(':name', "fiveM")); return;
    }

    const CONFIG = GetConfigFile<IFivemConfig>("fivem");
    if(!("servers" in CONFIG)) { interaction.editReply(trans('fivem:no-servers-found')); return; }

    const FiveMPath: FivemPath = CONFIG.servers as FivemPath;
    const FiveMServerNames = Object.keys(FiveMPath);

    if(FiveMServerNames.length === 0) { interaction.editReply({content: trans("fivem:no-servers-found")}); return }
    if(FiveMServerNames.length > 5) { interaction.editReply({content: trans("fivem:max-servers-defined")}); return }

    const Embed = {
        color: 6111187,
        fields: [
            {
                name: trans("fivem:card-title"),
                value: trans("fivem:card-body"),
                inline: true
            }
        ],
        thumbnail: {
            url: 'https://logos-world.net/wp-content/uploads/2021/03/FiveM-Logo.png',
        },
    };

    const row = new ActionRowBuilder();
    FiveMServerNames.forEach(key => {
        row.addComponents(
            new ButtonBuilder()
            .setCustomId('fivem-'+key)
            .setLabel(key)
            .setStyle(ButtonStyle.Primary)
        )
    });

    interaction.editReply({embeds: [Embed], components: [row]})
  }
};
