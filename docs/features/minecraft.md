# Minecraft Server Management

The DiscordBot provides server management capabilities for minecraft servers, allowing you to control multiple minecraft servers.

## Requirements
The bot makes use of Docker's built-in swarm cluster capabilities to manage multiple minecraft servers.
It is required to register your docker instance as a master node so the discord bot can execute commands through the cluster.
The bot uses horizontal scaling to manage the minecraft servers, it is not required to have more than one server (master node can run minecraft servers too)

The minecraft server manager feature is an opt-in feature, it is not enabled by default. To enable it, you need to make a new config file called `minecraft-servers.json` in the config directory of the bot.

### Example Configuration
```json
{
  "Server1": {
    "path": "/home/mcservers/ServerOne"
  },
  "Server2": {
    "path": "/home//mcservers/ServerTwo"
  },
  "Server3": {
    "path": "/home/mcservers/ServerThree"
  }
}
```


## ⛏️ Minecraft Server Support

The bot is designed to work with **Minecraft servers deployed as Docker Swarm services**. Based on the actual implementation, it provides:

- **Multi-Server Management**: Support for multiple Minecraft servers configured through JSON configuration
- **Docker Swarm Integration**: Manages servers as Docker services with scaling capabilities
- **Automatic Backups**: Creates backups when servers are stopped (if backup location is configured)
- **Real-time Status Monitoring**: Live server status, uptime, and node information

## 🛠️ Available Commands

### Start Minecraft Server
Start a selected Minecraft server.

**What it shows:**
- **Server Selection**: Choose from configured Minecraft servers via dropdown

![Server start](../images/minecraft_start.png)


### Stop Minecraft Server
Safely stops a Minecraft server and creates an automatic backup.

**What it shows:**
- **Server Selection**: Choose from configured Minecraft servers via dropdown

![Server stop](../images/minecraft_stop.png)


### Restart Minecraft Server
Performs a complete restart of a Minecraft server.

**What it shows:**
- **Server Selection**: Choose from configured Minecraft servers via dropdown

![Server restart](../images/minecraft_restart.png)

### Server Status Check
Displays comprehensive status information for a Minecraft server.

**What it shows:**
- **Server Status**: Shows if the server is running or not
- **Start Time**: When the server was last started
- **Host Node**: Which server the Minecraft server is running on

![Server status](../images/minecraft_status.png)
