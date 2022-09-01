import DiscordJS, { GatewayIntentBits } from 'discord.js'
import {StartSurvival} from './modules/mc_cmds';
import dotenv from 'dotenv'
dotenv.config() // create env for whole application.

const client = new DiscordJS.Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
})

client.on('ready', () => {
    console.log('discord bot has been connected!')
})

client.on('messageCreate', (message) => {
    if (message.author.bot) return; // dont response to self
    const result = message.content.toLowerCase()
    switch(result) {
        case 'hi': message.reply({content:'Hi! :D'}); break;
        case 'start survival': StartSurvival(message); break;
    }
})


client.login(process.env.TOKEN)