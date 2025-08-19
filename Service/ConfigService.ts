import path from 'path';
import fs from 'fs';
import { IMinecraftServerConfig } from '../Interfaces/IMinecraftServerConfig';

/**
 * Check if config file exist.
 * @param name 
 * @returns 
 */
export function HasConfigFile(name: string): boolean {
    const configFilePath = path.join(__dirname, '..', 'config', name+'.json');
    return fs.existsSync(configFilePath);
}

/**
 * return config file
 * @param name 
 * @returns 
 */
export function GetConfigFile<T>(name: string): T
{
    const configFilePath = path.join(__dirname, '..', 'config', name+'.json');

    try {
        return require(configFilePath);
    } catch(err)
    {
        throw new Error(`Failed to load config file: ${configFilePath}`);
    }
}