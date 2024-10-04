import { DockerObject } from '../DataObjects/DockerObject';
import { spawn } from 'child_process';

export class Docker {
    private container!: DockerObject;

    /**
     * Load the container information
     */
    public async LoadContainer(name: string): Promise<void> {
        this.container = await this.loadDockerContainer(name);
    }

    /**
     * Get the container information from the docker container
     * @param name 
     * @returns 
     */
    private async loadDockerContainer(name: string): Promise<DockerObject> {
        return new Promise<DockerObject>((resolve, reject) => {
            const process = spawn('docker', ['container', 'inspect', name]);

            let output = '';

            process.stdout.on('data', (data: any) => {
                output += data.toString();
            });

            process.stderr.on('data', (data: any) => {
                reject(data.toString());
            });

            process.on('close', (code: any) => {
                if (code === 0) {
                    const data = JSON.parse(output)[0];

                    resolve(new DockerObject(
                        name,
                        data["State"]["Status"],
                        data["State"]["Health"]["Status"],
                        new Date(data["State"]["StartedAt"]),
                        new Date(data["State"]["FinishedAt"])
                    ));
                } else {
                    reject(`Process exited with code ${code}`);
                }
            });
        });
    }

    /**
     * Get the container object
     */
    public Container(): DockerObject {
        return this.container;
    }
}