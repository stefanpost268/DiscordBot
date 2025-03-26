import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import Docker from "dockerode"; // Import dockerode
import { trans } from "../src/utils/Language";

const docker = new Docker(); // Initialize Dockerode instance

module.exports = {
  data: async () => {
    const descNodeList = await trans("commands:docker-node-list");
    const descNodeJoin = await trans("commands:docker-node-join");
    return new SlashCommandBuilder()
      .setName("docker")
      .setDescription("Docker-related commands")
      .addSubcommandGroup((group) =>
        group
          .setName("node")
          .setDescription("Node-related commands")
          .addSubcommand((subcommand) =>
            subcommand
              .setName("list")
              .setDescription(descNodeList)
          )
          .addSubcommand((subcommand) =>
            subcommand
              .setName("join")
              .setDescription(descNodeJoin)
          )
      );
  },
  async execute(interaction: ChatInputCommandInteraction) {
    const application = await interaction.client.application?.fetch();
    const ownerId = application?.owner?.id;

    if (interaction.user.id !== ownerId) {
        return interaction.reply({
            content: "Sorry this command is for the bot owner only.",
            ephemeral: true,
        });
    }

    const subcommandGroup = interaction.options.getSubcommandGroup(false);
    const subcommand = interaction.options.getSubcommand(false);

    await interaction.deferReply({ ephemeral: true });

    if(subcommandGroup === "node" && subcommand === "list") {
      return await getNodes(interaction);
    }

    if(subcommandGroup === "node" && subcommand === "join") {
      return await joinNodes(interaction);
    }

    return interaction.editReply("Invalid subcommand.");
  },
};

async function getNodes(interaction: ChatInputCommandInteraction) {
  let fields: { name: string; value: string; inline: boolean }[] = [];

  try {
    // Fetch Docker nodes
    const nodes = await docker.listNodes();
    nodes.forEach((node) => {
      fields.push({
        name: `Node: ${node.Description.Hostname}`,
        value: `Status: ${node.Status.State}\nRole: ${node.Spec.Role}\nAvailability: ${node.Spec.Availability}`,
        inline: false,
      });
    });

    if (fields.length === 0) {
      fields.push({
        name: "No Nodes Found",
        value: "There are no nodes in the Docker cluster.",
        inline: false,
      });
    }
  } catch (error: any) {
    fields.push({
      name: "Error",
      value: `Failed to fetch Docker nodes: ${error.message}`,
      inline: false,
    });
  }

  const embed = {
    color: 3447003,
    title: "Docker node list",
    description: `Here is the list of nodes in your Docker cluster.`,
    fields: fields,
    thumbnail: {
      url: 'https://www.docker.com/wp-content/uploads/2022/03/Moby-logo.png',
    },
    footer: {
      text: "Docker Node List",
    },
    timestamp: new Date().toISOString(),
  };

  interaction.editReply({ embeds: [embed] });
}

async function joinNodes(interaction: ChatInputCommandInteraction) {
  const swarmInfo = await docker.swarmInspect();
  const workerToken = swarmInfo.JoinTokens.Worker;
  const managerNodeIP = process.env.ServerIP;

  const workerJoinCommand = `docker swarm join --token ${workerToken} ${managerNodeIP}:2377`;

  const embed = {
    color: 3447003,
    title: "Docker node join",
    description: `To join this node to the Docker cluster, run the following command:\n\`\`\`${workerJoinCommand}\`\`\``,
    thumbnail: {
      url: 'https://www.docker.com/wp-content/uploads/2022/03/Moby-logo.png',
    },
    footer: {
      text: "Docker Node Join",
    },
    timestamp: new Date().toISOString(),
  };

  interaction.editReply({ embeds: [embed] });
}

