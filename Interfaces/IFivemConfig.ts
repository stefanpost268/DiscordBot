export interface IFivemConfig {
    servers: {
        [serverName: string]: string; // Server name as key, path as value
    };
}