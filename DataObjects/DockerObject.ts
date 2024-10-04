export class DockerObject {
    public name: string;
    public status: string;
    public health: string;
    public started: Date;
    public stopped: Date;

    constructor(name: string, status: string, health: string, started: Date, stopped: Date) {
        this.name = name;
        this.status = status;
        this.health = health;
        this.started = started;
        this.stopped = stopped;
    }
}