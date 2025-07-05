# Docker Management

The DiscordBot provides comprehensive Docker management capabilities, allowing you to manage Docker Swarm clusters directly from Discord. This feature allows server administrators to perform essential Docker operations such as listing nodes, joining new nodes to the cluster, and removing nodes through discord.

## 🐳 Docker Swarm Support

The bot is specifically designed to work with **Docker Swarm**, Docker's native clustering and orchestration solution. Based on the actual implementation, it provides:

- **Node Management**: List, join, and remove nodes from your Docker Swarm cluster
- **Service Monitoring**: View all services running across your cluster with replica status
- **Owner-Only Security**: All commands are restricted to the bot owner for security
- **Real-time Data**: Live information pulled directly from Docker API using dockerode


## 🛠️ Available Commands

### Show servers in the cluster
Lists all nodes in your Docker Swarm cluster with detailed status information.

**What it shows:**
- **Node Hostname**: The hostname of each node in the cluster
- **Status**: Current node state.
- **Role**: Node role (Manager or Worker)
- **Availability**: Node availability.

![Node List Command](../images/docker_node_list.png)
### Join server to the cluster
Generates a join token to join the Docker Swarm cluster.

**What it provides:**
- **Worker Join Token**: Automatically retrieved from swarm configuration token
- **Manager IP**: Uses the `ServerIP` environment variable for the manager node address
- **Port Configuration**: Includes the standard Docker Swarm port (2377)

![Node Join Command](../images/docker_node_join.png)
![Node Join Command](../images/docker_node_join.png)

*Generated join command for new nodes*

### Renove server from the cluster
Remove a specific worker from the Docker Swarm cluster.

**Features:**
- **Autocomplete**: Automatically shows available worker nodes to remove
- **Worker Node Filter**: Only shows worker nodes (manager nodes are protected)
- **Force Removal**: Uses force option to handle unresponsive nodes
- **Real-time Validation**: Fetches current node list for autocomplete

**Parameters:**
- `node` (required): Select from available worker nodes using autocomplete

![Node Leave Command](../images/docker_node_leave.png)

*Leave cluster command for nodes*


*Leave cluster command for nodes*


