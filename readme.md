# DiscordBot - discordjs
Introducing DiscordBot, a robust project meticulously crafted to revolutionize the way you remotely manage a plethora of services. At its core, DiscordBot is optimized to deliver unparalleled control over game servers, prominently featuring beloved titles such as Minecraft and FiveM.

Catering to both administrators and players alike, DiscordBot redefines the landscape of overseeing game servers by endowing you with effortless and comprehensive remote management capabilities. What truly sets DiscordBot apart is its remarkable adaptability, allowing users to seamlessly transition between diverse game servers without necessitating intervention from administrators.

Unlock a new realm of game server management possibilities with DiscordBot - where control meets convenience.

## How to Get Started
To run the project you need to have node 18 or higher installed on your dev/dist machine.

1. Installation: Begin by downloading the DiscordBot project:
- `git clone https://github.com/stefanpost268/DiscordBot.git`

2. Environment Setup: Navigate to the project folder and configure your environment variables:
 - `cd ./discordbot`
 - `cp .env.example .env`
3. Development Mode: Launch the development server with Node.js:
 - `npm install`
 - `npm run dev`

## Distribution
The distribution version of the DiscordBot project is aimed at being uses on the linux platform. Follow these steps to set up and distribute the project.

### 1. Check configuration in Development Mode
Before creating a distribution version, ensure that the settings are correctly configured in development mode.

### 2. Build the project
Run the following command to build the application:
- `npm run build`

### 3. Download Node Packages
Navigate to the dist directory and install the necessary node packages:
- `cd ./dist`
- `npm install`

### 4. Run the Application
After installing the node packages, you can run the application using the following command:
- `node index.js`

# Requirements before release
- [x] Github automation for github wiki
- [ ] Docker support for production version (this branch...)

# Future features:
- [x] Support for running in Linux/MacOs.
- [x] CPU info support.
- [x] MEMORY info support.
- [x] Managing mc servers in docker.
- [x] Docker swarm support.
- [x] PR checklist
- [ ] Rsync backup support.
- [ ] Ark server management support