import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
import { getGlucose, MessageFormat, GlucoseRecord } from "../src/glucose";

module.exports = {
  data: async () => {
    const desc = await trans("commands:glucose");
    return new SlashCommandBuilder()
    .setName("glucose")
    .setDescription(desc)
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: false });

    const IMG_URL = "https://static.vecteezy.com/";
    const ICON = {
      green: IMG_URL+"system/resources/thumbnails/009/341/122/small_2x/tick-icon-symbol-sign-design-free-png.png",
      yellow: IMG_URL+ "system/resources/previews/012/042/301/non_2x/warning-sign-icon-transparent-background-free-png.png",
      red: IMG_URL+"system/resources/thumbnails/012/042/292/small/warning-sign-icon-transparent-background-free-png.png",
    };

    if (null || interaction.user.id !== process.env.CAN_SEE_GLUCOSE) {
      interaction.editReply(trans("server:not-permitted"));
      return;
    }
    getGlucose(trans)
      .then((glucose: GlucoseRecord) => {
        const glucoseLevel = glucose["mmol/l"];
        const icon =
          glucoseLevel < 4.0
            ? ICON.red
            : glucoseLevel > 10.0 && glucoseLevel < 15.0
            ? ICON.yellow
            : glucoseLevel >= 15.0
            ? ICON.red
            : ICON.green;

        const messageText: string = MessageFormat(glucoseLevel, 3.6, trans);

        const embed = {
          color: 0x0099ff,
          author: {
            name: trans("glucose:card-title"),
          },
          description: messageText.split("</br>").join("\n"),
          thumbnail: {
            url: icon,
          },
          timestamp: new Date(glucose["time"]).toISOString(),
        };

        interaction.editReply({ embeds: [embed] });
      })
      .catch((error: string) => {
        interaction.editReply(error);
      });
  },
};
