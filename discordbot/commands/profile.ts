import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { trans } from "../src/utils/Language";
import UserService from "../Service/UserService";

module.exports = {
  data: async () => {
    const desc = await trans("commands:profile");
    return new SlashCommandBuilder()
      .setName("profile")
      .setDescription(desc);
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });
    const discordUser = interaction.user;
    const user = await UserService.getUserOrCreate(discordUser);
    
    const embed = {
      color: 6111187,
      title: `User Profile for ${user.username}`,
      description: `User ID: ${user.id}`,
      fields: [
        {
          name: "Joined Discord",
          value: discordUser.createdAt.toISOString().split('T')[0],
        },
        {
          name: "First Interaction with Bot",
          value: user.created_at.toISOString().split('T')[0],
        }
      ],
      thumbnail: {
        url: typeof discordUser.avatarURL === "function" ? discordUser.avatarURL() || "" : "",
      },
    };
    
    interaction.editReply({ embeds: [embed] });
  },
};
