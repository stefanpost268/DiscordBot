import { SlashCommandBuilder, GatewayIntentBits, EmbedBuilder, Routes } from 'discord.js';
import * as DiscordJS from 'discord.js';
import { StartSurvival, SelectMcServer} from './modules/mc_cmds';
import { StartFiveMServer, SelectFiveMServer, StopFiveMServer } from './modules/fivem_cmds';
import { StorageDialog, GetStorage } from './modules/diskspace';
import { GlucoseDialog } from './modules/glucose';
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

// const commands = [
//     new SlashCommandBuilder().setName('storage').setDescription('Get current server storage!'),
//     new SlashCommandBuilder().setName('mcstart').setDescription('List  of minecraft servers to start')
// ].map(command=>command.toJSON())

const rest = new REST({ version: '10'}).setToken(process.env.TOKEN)
if(process.env.ClientId == undefined) { throw new Error('ClientId Undefined');  }
const client_id: string = process.env.ClientId;
const guild_id = process.env.GuildId;
if(guild_id == undefined) { throw new Error('ClientId not specified, please change it in env.'); }

rest.put(Routes.applicationGuildCommands(client_id, guild_id), { body: [
    new SlashCommandBuilder().setName('storage').setDescription('Get current server storage!'),
    new SlashCommandBuilder().setName('mcstart').setDescription('List of minecraft servers to start')
] })

client.on('ready', () => {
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
    const { commandName } = interaction
    switch(commandName) {
        case 'storage': StorageDialog(interaction, EmbedBuilder); break;
        case 'mcstart': SelectMcServer(interaction, GetStorage(interaction, 'GB')); break;
    }
})

client.on('messageCreate', (message) => {
    if (message.author.bot) return; // dont response to self
    const result = message.content.toLowerCase()
    switch(result) {
        // case '!start survival': StartSurvival(message); break;
        case '!storage': StorageDialog(message, EmbedBuilder); break;
        case '!glucose': GlucoseDialog(message); break;
        case '!start mc': SelectMcServer(message, GetStorage(message, 'GB')); break;
        case '!start fivem': SelectFiveMServer(message); break;
        case '!stop fivem': StopFiveMServer(message); break;
    }
})

client.login(process.env.TOKEN)