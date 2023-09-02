import { SlashCommandBuilder } from "discord.js";
import { trans } from "../src/utils/Language";

module.exports = {
  data: async () => {
    const desc = await trans("commands:mc-stop");
    return new SlashCommandBuilder()
      .setName("stop-mc")
      .setDescription(desc)
  },
  async execute(interaction: any) {
    const { exec } = require('child_process');

    // Check for running Java processes
    exec('ps aux | grep java', (error: any, stdout: any, stderr: any) => {
      if (error) {
        console.error(`Error checking for Java processes: ${error.message}`);
        return;
      }

      const processes = stdout.split('\n');
      let javaProcesses = [];

      // Filter out the grep process and collect Java processes
      for (const processInfo of processes) {
        if (!processInfo.includes('grep java')) {
          javaProcesses.push(processInfo);
        }
      }

      if (javaProcesses.length === 0) {
        interaction.reply({ content: trans('minecraft:no-server-running'), ephemeral: true });
      } else {
        // Terminate Java processes
        javaProcesses.forEach((processInfo) => {
          const pid = processInfo.split(/\s+/)[1];
          exec(`kill -9 ${pid}`, (error: any, stdout: any, stderr: any) => {
            if (error) {
              console.error(`Error stopping Java process (PID ${pid}): ${error.message}`);
              return;
            }
          });
        });

        interaction.reply(trans('minecraft:stop-server'));
      }
    });
  }
};

