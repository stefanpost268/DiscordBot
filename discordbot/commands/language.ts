import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
const { trans } = require("../src/utils/Language");
import UserService from "../Service/UserService";
import { Language } from "@prisma/client";

module.exports = {
  data: async () => {
    const desc = await trans("commands:language");
    return new SlashCommandBuilder()
      .setName("language")
      .setDescription(desc)
      .addStringOption((option) =>
        option
          .setName("option")
          .setDescription("Choose your preferred language")
          .addChoices(
            { name: "System", value: "NULL" },
            { name: "Dutch", value: "nl" },
            { name: "English", value: "en" }
          )
          .setRequired(true)
      );
  },
  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });
    let selectedLang = interaction.options.getString("option");
    if(selectedLang === "NULL") { selectedLang = interaction.locale; }
    const updated = await UserService.setUserLang(interaction.user, selectedLang as Language)
    if(updated) {
        interaction.editReply("Your language has been set to: " + selectedLang );
    } else {
        interaction.editReply("Could not update language!");
    }
  },
};
