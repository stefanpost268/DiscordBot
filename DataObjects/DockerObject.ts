import { spawn } from 'child_process';

export class DockerObject {
    public name: string;
    public status: string;
    public started: Date;
    public stopped: Date;

    constructor(name: string, status: string, started: Date, stopped: Date) {
        this.name = name;
        this.status = status;
        this.started = started;
        this.stopped = stopped;
    }

    /**
     * Check if the container is running
     */
    public isRunning(): boolean {
        return this.status === "running";
    }

    /**
     * Get the date the container was started
     */
    public startDate(): string
    {
        return this.started.toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' });
    }

    /**
     * Get the date the container was stopped
     */
    public stopDate(): string
    {
        return this.stopped.toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' });
    }

    /**
     * Run time in seconds
     */
    public runTime(): number
    {
        return Math.floor((new Date().getTime() - this.started.getTime()) / 1000);
    }

    /**
     * Run command inside the container
     * @param command 
     * @returns 
     */
    public runInContainer(command: string): Promise<string> {
        return new Promise<string>((resolve, reject) => {
            const process = spawn('docker', ['exec', this.name, '/usr/local/bin/rcon-cli', command]);

            let output = '';

            process.stdout.on('data', (data: any) => {
                output += data.toString();
            });

            process.stderr.on('data', (data: any) => {
                reject(data.toString());
            });

            process.on('close', (code: any) => {
                if (code === 0) {
                    resolve(output);
                } else {
                    reject(`Process exited with code ${code}`);
                }
            });
        });
    }

    /**
     * Start docker container.
     */
    public start(): Promise<boolean> {
        return this.executeContainerAction('start');
    }

    /**
     * Restart the docker container.
     */
    public restart(): Promise<boolean> {
        return this.executeContainerAction('restart');
    }

    private executeContainerAction(command: string): Promise<boolean> {
        return new Promise<boolean>((resolve, reject) => {
            const process = spawn('docker', ['container', command, this.name]);

            process.on('close', (code: any) => {
                if (code === 0) {
                    resolve(true);
                } else {
                    reject(false);
                }
            });
        });
    }
}