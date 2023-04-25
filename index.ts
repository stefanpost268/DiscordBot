import { SlashCommandBuilder, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import * as DiscordJS from 'discord.js';
import { StartSurvival, SelectMcServer, StopSurvival} from './src/mc_cmds';
import { StartFiveMServer, SelectFiveMServer, StopFiveMServer } from './src/fivem_cmds';
import { StorageDialog, GetStorage } from './src/diskspace';
import { GlucoseDialog } from './src/glucose';
const { REST } = require('@discordjs/rest')
import * as dotenv from 'dotenv'
import { initLang, trans } from './src/utils/Language';

dotenv.config() // init env
initLang(); // init Language

const client = new DiscordJS.Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
})

const rest = new REST({ version: '10'}).setToken(process.env.TOKEN)
if(process.env.ClientId == undefined) { throw new Error('ClientId Undefined');  }
if(process.env.GuildId == undefined) { throw new Error(trans('server:guild-id-undefined')); }

const commands = [
    new SlashCommandBuilder().setName('glucose').setDescription(trans('commands:glucose')),
    new SlashCommandBuilder().setName('storage').setDescription(trans('commands:storage')),
]

// Register the commands globally
if(client.user !== null) {
    rest.put(DiscordJS.Routes.applicationCommands(client.user.id), { body: commands })
        .then(() => console.log(trans('server:registered-commands')))
        .catch(console.error);
}

client.on('ready', async () => {
    console.log(trans('server:connected-bot'))
})

client.on('interactionCreate', async (interaction) => {
    if (interaction.isButton()) {
        const BtnName = interaction.customId
        if (BtnName.includes('mc-')) StartSurvival(BtnName, interaction, trans);
        else if(BtnName.includes('fivem-')) StartFiveMServer(BtnName, interaction);
    }

    if(!interaction.isChatInputCommand()) return;

    const { commandName, user } = interaction
    switch (commandName) {
        case 'glucose': GlucoseDialog(interaction, user, trans); break;
        case 'storage': StorageDialog(interaction, trans); break;
    }
})

client.on('messageCreate', (message) => {
    if (message.author.bot) return; // dont response to self
    const result = message.content.toLowerCase()
    switch(result) {
        case '!glucose': GlucoseDialog(message, message.author, trans); break;
        case '!storage': StorageDialog(message, trans); break;
        case '!start mc': SelectMcServer(message, GetStorage(message, trans, 'GB'), trans); break;
        case '!murder mc': StopSurvival(message, trans); break
        case '!start fivem': SelectFiveMServer(message); break;;
        case '!stop fivem': StopFiveMServer(message); break;
    }
})

client.login(process.env.TOKEN)
