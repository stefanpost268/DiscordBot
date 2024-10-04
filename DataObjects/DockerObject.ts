export class DockerObject {
    public status: string;
    public started: Date;
    public stopped: Date;

    constructor(status: string, started: Date, stopped: Date) {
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
}