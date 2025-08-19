import { SlashCommandBuilder, ChatInputCommandInteraction, Client } from "discord.js";
import Docker, { Service } from "dockerode"; // Import dockerode
import { trans } from "../src/utils/Language";

const docker = new Docker();

module.exports = {
data: async () => {
    const descNodeList = await trans("commands:docker-node-list");
    const descNodeJoin = await trans("commands:docker-node-join");
    const descNodeLeave = await trans("commands:docker-node-leave");
  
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
          .addSubcommand((subcommand) =>
            subcommand
              .setName("leave")
              .setDescription(descNodeLeave || "Remove a node from the Docker cluster")
              .addStringOption((option) =>
                option
                  .setName("node")
                  .setDescription("Select the node to remove")
                  .setRequired(true)
                  .setAutocomplete(true)
              )
          )
      )
      .addSubcommandGroup((group) => 
        group
          .setName("service")
          .setDescription("Service-related commands")
          .addSubcommand((subcommand) =>
            subcommand
              .setName("list")
              .setDescription("List all services in the Docker cluster")
          )
      );
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });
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

    if(subcommandGroup === "service") {
      switch (subcommand) {
        case "list":
          return await await getServices(interaction);
      }
    }
  
    if(subcommandGroup === "node") {
      switch (subcommand) {
        case "list":
          return await getNodes(interaction);
        case "join":
          return await joinNodes(interaction);
        case "leave":
          return await leaveNodes(interaction);
      }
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

async function leaveNodes(interaction: ChatInputCommandInteraction) {
  try {
    // Get the selected node ID from the interaction
    const nodeId = interaction.options.getString("node", true);

    // Fetch the node using its ID
    const node = docker.getNode(nodeId);

    // Remove the node from the Swarm
    await node.remove({ force: true });

    // Reply with a success message
    await interaction.editReply({
      content: `The node with ID \`${nodeId}\` has been successfully removed from the Docker cluster.`,
    });
  } catch (error: any) {
    // Handle errors and reply with an error message
    await interaction.editReply({
      content: `Failed to remove the node: ${error.message}`,
    });
  }
}

async function getServices(interaction: ChatInputCommandInteraction) {
  const services = await docker.listServices();
  let fields: { name: string; value: string; inline: boolean }[] = [];

  for (const service of services) {
    const modeObject = service.Spec!.Mode;

    const mode = modeObject?.Replicated
      ? 'Replicated'
      : modeObject?.Global !== undefined
      ? 'Global'
      : 'Unknown';

    const replicas = modeObject?.Replicated?.Replicas ?? 'N/A';

    // Fetch tasks and filter for running state manually
    let activeReplicas = "N/A";
    try {
      const tasks = await docker.listTasks({
        filters: {
          service: [service.ID],
        },
      });

      // Filter tasks for the 'running' state
      activeReplicas = tasks.filter((task) => task.Status.State === 'running').length.toString();
    } catch (error) {
      console.error(`Failed to fetch tasks for service ${service.ID}:`, error);
      activeReplicas = 'N/A';
    }

    fields.push({
      name: `Service: ${service.Spec!.Name}`,
      value: `ID: ${service.ID}\nMode: ${mode}\nReplicas: ${replicas} (Active: ${activeReplicas})`,
      inline: false,
    });
  }

  const embed = {
    color: 3447003,
    title: "Docker services list",
    description: `Here is the list of services in your Docker cluster.`,
    fields: fields,
    thumbnail: {
      url: 'https://www.docker.com/wp-content/uploads/2022/03/Moby-logo.png',
    },
    footer: {
      text: "Docker Services List",
    },
    timestamp: new Date().toISOString(),
  };

  interaction.editReply({ embeds: [embed] });
}

async function getWorkerNodeChoices() {
  try {
    const nodes = await docker.listNodes();
    return nodes
    .filter((node) => node.Spec.Role === "worker")
    .map((node) => ({
      name: node.Description.Hostname, // Display the hostname
      value: node.ID, // Use the node ID as the value
    }));
  } catch (error) {
    console.error("Failed to fetch nodes:", error);
    return [];
  }
}

// Register the interactionCreate event listener globally
module.exports.registerAutocomplete = (client: Client) => {
  client.on("interactionCreate", async (interaction) => {
    if (!interaction.isAutocomplete()) return;

    if (interaction.commandName === "docker" && interaction.options.getSubcommand() === "leave") {
      try {
        // Fetch the latest list of worker nodes
        const nodes = await getWorkerNodeChoices();
        const focusedValue = interaction.options.getFocused(); // Get the user's input
        const filtered = nodes.filter((node) =>
          node.name.toLowerCase().includes(focusedValue.toLowerCase())
        );

        // Respond with the filtered list of nodes
        await interaction.respond(
          filtered.map((node) => ({
            name: node.name, // Display the hostname
            value: node.value, // Use the node ID as the value
          }))
        );
      } catch (error) {
        console.error("Failed to fetch worker nodes for autocomplete:", error);
        await interaction.respond([]);
      }
    }
  });
};

