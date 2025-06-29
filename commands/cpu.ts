import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
import CpuService from "../Service/CpuService";

module.exports = {
  data: async () => {
    const desc = await trans("commands:cpu");
    return new SlashCommandBuilder()
      .setName("cpu")
      .setDescription(desc);
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });

    const cpus = CpuService.getCpuCores();
    const cpuLoad = CpuService.getCpuLoad();
    const manufacturer = CpuService.getManufacturerName(cpus[0].model);
    const manufacturerLogo = CpuService.getManuFacturerLogo(manufacturer);
    const cpuModel = CpuService.getCpuModelName(manufacturer, cpus[0].model);

    // Calculate load percentages
    const loadPercent1 = (cpuLoad.load1 * 100).toFixed(0) + "%";
    const loadPercent5 = (cpuLoad.load5 * 100).toFixed(0) + "%";
    const loadPercent15 = (cpuLoad.load15 * 100).toFixed(0) + "%";

    const embed = {
      color: CpuService.getManuFacturerColor(manufacturer),
      title: 'CPU Information (' + manufacturer + ')',
      description: `**Model:** ${cpuModel} \n\n`,
      fields: [
        {
          name: "**Core Load:**",
          value: `1m: ${cpuLoad.load1} (${loadPercent1})\n5m: ${cpuLoad.load5} (${loadPercent5})\n15m: ${cpuLoad.load15} (${loadPercent15})`,
        },
        ...cpus.map((core, index) => ({
          name: `Core ${index + 1}`,
          value: (core.speed / 1000).toFixed(2) + " Ghz",
          inline: true,
        }))
      ],
      thumbnail: {
        url: manufacturerLogo,
      },
    };

    interaction.editReply({ embeds: [embed] });
  }
};
