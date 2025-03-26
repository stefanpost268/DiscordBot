/**
 * @deprecated use IMinecraftServerConfig instead
 */
export interface IMinecraftConfig {
    servers: {
        [serverName: string]: string; // Server name as key, path as value
    };
}