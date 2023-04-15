import { SlashCommandBuilder, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import * as DiscordJS from 'discord.js';
import { StartSurvival, SelectMcServer, StopSurvival} from './src/mc_cmds';
import { StartFiveMServer, SelectFiveMServer, StopFiveMServer } from './src/fivem_cmds';
import { StorageDialog, GetStorage } from './src/diskspace';
import { GlucoseDialog } from './src/glucose';
const { REST } = require('@discordjs/rest')
import * as dotenv from 'dotenv'
dotenv.config() // create env for whole application.

const client = new DiscordJS.Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
})

const rest = new REST({ version: '10'}).setToken(process.env.TOKEN)
if(process.env.ClientId == undefined) { throw new Error('ClientId Undefined');  }
const guild_id = process.env.GuildId;
if(guild_id == undefined) { throw new Error('ClientId not specified, please change it in env.'); }

const commands = [
    new SlashCommandBuilder().setName('glucose').setDescription('Get current glucose!'),
    new SlashCommandBuilder().setName('storage').setDescription('Get current storage!'),
]

// Register the commands globally
if(client.user !== null) {
    rest.put(DiscordJS.Routes.applicationCommands(client.user.id), { body: commands })
        .then(() => console.log('Successfully registered global commands!'))
        .catch(console.error);
}

client.on('ready', async () => {
    console.log('discord bot has been connected!')
})

client.on('interactionCreate', async (interaction) => {
    if(interaction.isButton()) {
        const BtnName = interaction.customId
        console.log(BtnName);
        if(BtnName.includes('mc-')) StartSurvival(BtnName, interaction);
        else if(BtnName.includes('fivem-')) StartFiveMServer(BtnName, interaction);
        
    }
    if(!interaction.isChatInputCommand()) return
    const { commandName, user } = interaction
    switch(commandName) {
        case 'glucose': GlucoseDialog(interaction, user); break;
        case 'storage': StorageDialog(interaction, user); break;
    }
})

client.on('messageCreate', (message) => {
    if (message.author.bot) return; // dont response to s elf
    const result = message.content.toLowerCase()
    switch(result) {
        // case '!glucose': GlucoseDialog(message); break; 
        case '!storage': StorageDialog(message, EmbedBuilder); break;
        case '!start mc': SelectMcServer(message, GetStorage(message, 'GB')); break;
        case '!murder mc': StopSurvival(message); break;
        case '!start fivem': SelectFiveMServer(message); break;
        case '!stop fivem': StopFiveMServer(message); break;
    }
})

client.login(process.env.TOKEN)
