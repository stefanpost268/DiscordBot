const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { exec } = require('child_process');
const { promisify } = require('util');

dotenv.config(); // Initialize environment variables

const sourceDir = './dist'; // Your compiled TypeScript files
const deploymentsDir = process.env.DEPLOY_PATH + '/deployments'; // Folder to store versioned deployments
const currentDir = process.env.DEPLOY_PATH + '/current'; // Alias that points to the currently deployed version
const sharedDir = process.env.DEPLOY_PATH + '/shared'; // Shared folder

const MAX_RELEASES = 10; // Maximum number of stored releases

// Function to check if a file is a symbolic link
function isSymbolicLink(filePath) {
  try {
    return fs.lstatSync(filePath).isSymbolicLink();
  } catch (err) {
    if (err.code === 'ENOENT') {
      return false; // File does not exist
    }
    throw err;
  }
}

const execAsync = promisify(exec);

async function removeOldestRelease() {
  const releases = fs.readdirSync(deploymentsDir);
  if (releases.length > MAX_RELEASES) {
    releases.sort();
    const oldestRelease = path.join(deploymentsDir, releases[0]);
    fs.rmSync(oldestRelease, { recursive: true, force: true });
    console.log(`Removed the oldest release: ${releases[0]}`);
  }
}

async function restartDiscordBotService() {
  try {
    // Restart the Discord bot service with elevated permissions
    const { stdout, stderr } = await execAsync('sudo systemctl restart discordbot');
    console.log('Discord bot service has been restarted.');
    console.log(stdout);
  } catch (error) {
    console.error('Error restarting the service:', error);
  }
}

async function deploy() {
  try {
    // Check if the "dist" folder exists
    if (!fs.existsSync(sourceDir) || !fs.lstatSync(sourceDir).isDirectory()) {
      console.error('Error: The "dist" folder does not exist or is not a directory.');
      console.error('Please run "npm run build" to create the "dist" folder.');
      process.exit(1); // Exit with an error code
    }

    // Create a timestamp for the new version with milliseconds and microseconds
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.Z-]/g, '') + now.getUTCMilliseconds().toString().padStart(3, '0');

    // Add a unique identifier (e.g., process ID) to ensure uniqueness
    const uniqueIdentifier = process.pid;

    const versionDir = path.join(deploymentsDir, `${timestamp}-${uniqueIdentifier}`);

    // Ensure the destination directory exists
    fs.mkdirSync(versionDir, { recursive: true });

    // Use the cp command to copy the contents of the "dist" folder to the new release directory
    await execAsync(`cp -R ${sourceDir}/* ${versionDir}`);
    console.log('Copied the contents of the "dist" folder to the release directory.');

    // Run npm install in the deployment directory to install node modules
    await execAsync('npm install', { cwd: versionDir });
    console.log('Installed node modules in the deployment.');

    // Remove the old "current" alias if it exists and is a symbolic link
    if (isSymbolicLink(currentDir)) {
      fs.unlinkSync(currentDir);
    }

    // Create a new "current" alias pointing to the latest deployed version
    await fs.symlinkSync(versionDir, currentDir, 'dir');

    // Check and remove the oldest release if the maximum limit is exceeded
    await removeOldestRelease();

    // Create symbolic links from files and folders in the shared folder to the current directory
    const sharedItems = fs.readdirSync(sharedDir);

    sharedItems.forEach((item) => {
      const sharedItemPath = path.join(sharedDir, item);
      const currentItemPath = path.join(versionDir, item);

      if (fs.lstatSync(sharedItemPath).isDirectory()) {
        // If it's a directory, create a symbolic link to the shared directory
        if (!fs.existsSync(currentItemPath)) {
          fs.symlinkSync(sharedItemPath, currentItemPath, 'junction');
        }
      } else {
        // If it's a file, create a symbolic link to the shared file
        if (!fs.existsSync(currentItemPath)) {
          fs.symlinkSync(sharedItemPath, currentItemPath, 'file');
        }
      }
    });

    console.log('Deployment complete! Current version:', timestamp);

    // Restart the Discord bot service after deployment
    await restartDiscordBotService();
  } catch (error) {
    console.error('Deployment failed:', error);
  }
}

deploy();
