import { DockerObject } from '../DataObjects/DockerObject';
import { spawn } from 'child_process';

export class Docker {
    async getDockerContainer(containerName: string) {
        const result = new Promise<string>((resolve, reject) => {
            const process = spawn('docker', ['container', 'inspect', containerName]);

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

        try {
            const output = await result;
            const data = JSON.parse(output)[0];

            return new DockerObject(
                containerName,
                data["State"]["Status"],
                data["State"]["Health"]["Status"],
                new Date(data["State"]["StartedAt"]),
                new Date(data["State"]["FinishedAt"])
            );
        } catch (error) {
            console.error(error);
            return null;
        }
    }
}