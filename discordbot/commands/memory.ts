import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
const os = require('os');

module.exports = {
  data: async () => {
    const desc = await trans("commands:glucose");
    return new SlashCommandBuilder()
      .setName("memory")
      .setDescription(desc);
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });

    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const totalMemoryMB = Math.round(totalMemory / (1024 * 1024));
    const usedMemoryMB = Math.round(usedMemory / (1024 * 1024));
    const freeMemoryMB = Math.round(freeMemory / (1024 * 1024));
    const usedMemoryPercentage = Number(((usedMemory / totalMemory) * 100).toFixed(2));

    const embed = {
      color: 6111187,
      fields: [
        {
          name: 'Total Memory',
          value: `${totalMemoryMB} MB`,
          inline: false,
        },
        {
          name: 'Used Memory',
          value: `${usedMemoryMB} / ${totalMemoryMB} MB (${usedMemoryPercentage}%)`,
          inline: true,
        },
        {
          name: 'Free Memory',
          value: `${freeMemoryMB} / ${totalMemoryMB} MB (${ 100 - usedMemoryPercentage}%)`,
          inline: false
        }
      ],
      thumbnail: {
        url: 'https://framesinaction.com/wp-content/uploads/2016/02/memory-card-icon-768x768.png',
      },
    };

    interaction.editReply({ embeds: [embed] });
  }
};
