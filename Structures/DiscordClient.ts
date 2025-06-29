import { Client, Collection, GatewayIntentBits } from "discord.js";

export default class DiscordClient extends Client {
    commands: Collection<string, any>;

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