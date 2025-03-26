import { SlashCommandBuilder, GatewayIntentBits, Collection, Client } from 'discord.js';
import * as DiscordJS from 'discord.js';
import { RestartSurvival, StartSurvival, StatusSurvival, StopSurvival } from './src/mc_cmds';
import { StartFiveMServer } from './src/fivem_cmds';
const { REST } = require('@discordjs/rest')
import * as dotenv from 'dotenv'
import { initLang, trans } from './src/utils/Language';
const dockerCommand = require("./commands/docker");

const path = require('node:path');
const fs = require('node:fs');

dotenv.config() // init env
initLang(); // init Language

class ExtendedClient extends Client {
    commands: Collection<string, any>; // Replace `any` with the type of your command objects

    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent
            ]
        });

        this.commands = new Collection<string, any>();
    }
}

const client = new ExtendedClient();



const rest = new REST({ version: '10'}).setToken(process.env.TOKEN)
if(process.env.ClientId == undefined) { throw new Error('ClientId Undefined');  }
if(process.env.GuildId == undefined) { throw new Error(trans('server:guild-id-undefined')); }

client.on('ready', async () => {
    dockerCommand.registerAutocomplete(client); // Register the autocomplete listener
    const commandsPath = path.join(__dirname, 'commands');
    const commandFiles = fs.readdirSync(commandsPath);

    // get commands
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        
        if ('data' in command && 'execute' in command) {
            const slashCommandData = await command.data();
            command.data = () => slashCommandData;
            client.commands.set(slashCommandData.name, command);
        } else {
            console.error(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
        }
    }

    console.log(trans('server:connected-bot'))

    const commands: Array<SlashCommandBuilder> = [];
    
    client.commands.forEach(command => {
        commands.push(command.data());
    });

    if(client.user !== null) {
        rest.put(DiscordJS.Routes.applicationCommands(client.user.id), { body: commands })
            .then(() => console.log(trans('server:registered-commands')))
            .catch(console.error);
    }
})

client.on('interactionCreate', async (interaction) => {
    if (interaction.isButton()) {
        const BtnName = interaction.customId
        if (BtnName.includes('mc-start-')) { StartSurvival(BtnName, interaction, trans); return; }
        if (BtnName.includes('mc-stop-')) { StopSurvival(BtnName, interaction, trans); return; }
        if (BtnName.includes('mc-restart-')) { RestartSurvival(BtnName, interaction, trans); return; }
        if (BtnName.includes('mc-status-')) { StatusSurvival(BtnName, interaction, trans); return; }
        if (BtnName.includes('fivem-')) { StartFiveMServer(BtnName, interaction); return; }
    }
    
    if(!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

	if (!command) {
		interaction.reply({
            content: `No command matching ${interaction.commandName} was found.`,
            ephemeral: true
        });
        return;
	}

	try {
		await command.execute(interaction, trans);
	} catch (error) {
		console.error(error);
		if (interaction.replied || interaction.deferred) {
			await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
		} else {
			await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
		}
	}
})

client.on('messageCreate', (message) => {
    if (message.author.bot) return; // dont response to self
})

client.login(process.env.TOKEN)
