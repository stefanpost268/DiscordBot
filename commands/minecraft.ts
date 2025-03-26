import { SlashCommandBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle } from "discord.js";
import { trans } from "../src/utils/Language";
import { McPath } from "../src/mc_cmds";
import { HasConfigFile, GetConfigFile } from "../Service/ConfigService"
import { Docker } from "../Helper/Docker";
import { IMinecraftServerConfig } from "../Interfaces/IMinecraftServerConfig";

module.exports = {
    data: async () => {
        const desc = await trans("commands:minecraft");
        const descStart = await trans("commands:minecraft-start");
        const serverOptions = Object.keys(await GetConfigFile<IMinecraftServerConfig>("minecraft-servers")).map((server) => ({
            name: server,
            value: server
        }));

        return new SlashCommandBuilder()
        .setName("minecraft")
        .setDescription(desc)
        .addSubcommand((group) =>
            group
            .setName("start")
            .setDescription(descStart)
            .addStringOption((option) =>
                option
                .setName("minecraft-server")
                .setDescription("Select the minecraft server to start")
                .addChoices(serverOptions)
                .setRequired(true)
            )
        );
    },
    async execute(interaction: any) {
        await interaction.deferReply({ ephemeral: true });

        const serverName = interaction.options.getString("minecraft-server");
  
        const docker = new Docker();
        
        try {
            await docker.LoadContainer(serverName);
        } catch (error) {
            interaction.editReply("An error occurred while trying to start the server.");
            return;
        }
    
        if(docker.Container().isRunning()) {
            interaction.editReply(trans("minecraft:server-already-running"));
            return;
        }
    
        const result = docker.Container().start();
    
        result.catch(() => interaction.editReply("An error occurred while trying to start the server."));
    
        interaction.editReply(trans("minecraft:starting-server").replace(':server', serverName));
    }
}