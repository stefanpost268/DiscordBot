import path from 'path';
import fs from 'fs';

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
export function GetConfigFile(name: string): Array<any>
{
    const configFilePath = path.join(__dirname, '..', 'config', name+'.json');

    try {
        return require(configFilePath);
    } catch(err)
    {
        return [];
    }
}