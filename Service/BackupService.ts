import { GetConfigFile } from './ConfigService';

export default class BackupService {
    private static instance: BackupService;

    private constructor() {
    }

    /**
     * Get Singleton instance of BackupService
     * @returns {BackupService}
     */
    public static getInstance(): BackupService {
        if (!BackupService.instance) {
            BackupService.instance = new BackupService();
        }
        return BackupService.instance;
    }

    /**
     * Returns if backup location is configurated.
     * @returns {Promise<void>}
     */
    public async isBackupLocationConfigured(): Promise<boolean> {
        return process.env.MCBackupRoute !== undefined && process.env.MCBackupRoute !== "";
    }

    /**
     * Return backup directory.
     * @returns {Promise<string>}
     */
    public async getBackupDirectory(): Promise<string> {
        return process.env.MCBackupRoute ?? "";
    }

    /**
     * Creates a backup of the folder.
     * 
     * @param {string} folderPath - The path to the folder to backup.   
     * @param {string} backupName - The name of the backup. (format: BACKUPNAME_YYYYMMDD_HHMMSS)
     * @returns {Promise<boolean>}
     */
    public async BackupFolder(folderPath: string, backupName: string): Promise<boolean> {
        const fs = require('fs');
        const path = require('path');
        const archiver = require('archiver');

        return new Promise((resolve, reject) => {
            try {
                if (!fs.existsSync(folderPath)) {
                    throw new Error(`Folder not found: ${folderPath}`);
                }

                const backupDirectory = process.env.MCBackupRoute ?? "";
                if (!backupDirectory) {
                    throw new Error("Backup directory is not configured.");
                }

                if (!fs.existsSync(backupDirectory)) {
                    fs.mkdirSync(backupDirectory, { recursive: true });
                }

                const isoDate = new Date().toISOString().replace(/[-:]/g, "").split(".")[0];
                const fullBackupName = `${backupName}_${isoDate}`;

                const backupFilePath = path.join(backupDirectory, `${fullBackupName}.zip`);

                const output = fs.createWriteStream(backupFilePath);
                const archive = archiver('zip', { zlib: { level: 9 } });

                output.on('close', () => {
                    console.log(`Backup created successfully at: ${backupFilePath}`);
                    resolve(true);
                });

                archive.on('error', (err: any) => {
                    console.error("Error creating archive:", err);
                    reject(err);
                });

                archive.pipe(output);
                archive.directory(folderPath, false);
                archive.finalize();
            } catch (error) {
                console.error("Error creating backup:", error);
                reject(error);
            }
        });
    }

}