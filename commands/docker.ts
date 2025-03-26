import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
import Docker from "dockerode"; // Import dockerode
const os = require('os');

const docker = new Docker(); // Initialize Dockerode instance

module.exports = {
  data: async () => {
    const desc = await trans("commands:docker-cluster");
    return new SlashCommandBuilder()
      .setName("docker-cluster")
      .setDescription(desc);
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });

    let fields: { name: string; value: string; inline: boolean }[] = [];

    try {
      // Fetch Docker info
      const info = await docker.info();

      const nodes = await docker.listNodes();
      nodes.forEach((node) => {
        fields.push({
          name: `Node: ${node.Description.Hostname}`,
          value: `Status: ${node.Status.State}\nRole: ${node.Spec.Role}\nAvailability: ${node.Spec.Availability}`,
          inline: false,
        });
      });
    } catch (error: any) {
      fields.push({
        name: "Error",
        value: `Failed to fetch Docker info or nodes: ${error.message}`,
        inline: false,
      });
    }

    const embed = {
      color: 3447003, // A blue color for the embed
      title: "Docker Cluster Status",
      description: `Here is the current status of your Docker cluster.`,
      fields: fields,
      thumbnail: {
        url: 'https://www.docker.com/wp-content/uploads/2022/03/Moby-logo.png', // Docker logo
      },
      footer: {
        text: "Docker Cluster",
      },
      timestamp: new Date().toISOString(), // Convert Date to ISO 8601 string
    };

    interaction.editReply({ embeds: [embed] });
  }
};