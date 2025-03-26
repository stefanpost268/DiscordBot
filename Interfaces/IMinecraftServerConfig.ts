export interface IMinecraftServerConfig {
    [serverName: string]: {
        path: string;
        configuration: {
            default: {
                ram: number;
            };
            node: {
                [nodeId: string]: {
                    ram: number;
                };
            };
        };
    };
}