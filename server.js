const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Store connected players
const players = new Map();
let nextPlayerId = 1;

// Broadcast to all connected clients
function broadcast(data, excludeClient = null) {
  wss.clients.forEach(client => {
    if (client !== excludeClient && client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
}

// WebSocket connection handler
wss.on('connection', (ws) => {
  // Generate unique player ID
  const playerId = nextPlayerId++;

  // Initialize player data
  const player = {
    id: playerId,
    x: Math.floor(Math.random() * 20) + 5,
    y: Math.floor(Math.random() * 15) + 5,
    color: `hsl(${Math.random() * 360}, 70%, 60%)`,
    name: `Player${playerId}`,
    inventory: [
      { id: 1, name: 'Sword', icon: '🗡️' },
      { id: 2, name: 'Potion', icon: '🧪' },
      { id: 3, name: 'Shield', icon: '🛡️' }
    ]
  };

  players.set(playerId, player);

  console.log(`Player ${playerId} connected. Total players: ${players.size}`);

  // Send initial data to the new player
  ws.send(JSON.stringify({
    type: 'init',
    playerId: playerId,
    player: player,
    players: Array.from(players.values())
  }));

  // Notify other players about the new player
  broadcast({
    type: 'playerJoined',
    player: player
  }, ws);

  // Handle messages from client
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      switch (data.type) {
        case 'move':
          // Update player position
          if (players.has(playerId)) {
            const player = players.get(playerId);
            player.x = data.x;
            player.y = data.y;

            // Broadcast movement to all other players
            broadcast({
              type: 'playerMoved',
              playerId: playerId,
              x: data.x,
              y: data.y
            }, ws);
          }
          break;

        case 'chat':
          // Broadcast chat message to all players
          broadcast({
            type: 'chat',
            playerId: playerId,
            playerName: players.get(playerId)?.name || 'Unknown',
            message: data.message,
            timestamp: Date.now()
          });

          // Echo back to sender
          ws.send(JSON.stringify({
            type: 'chat',
            playerId: playerId,
            playerName: players.get(playerId)?.name || 'Unknown',
            message: data.message,
            timestamp: Date.now()
          }));
          break;

        case 'inventoryUpdate':
          // Update player inventory
          if (players.has(playerId)) {
            players.get(playerId).inventory = data.inventory;
          }
          break;
      }
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  // Handle client disconnect
  ws.on('close', () => {
    console.log(`Player ${playerId} disconnected`);
    players.delete(playerId);

    // Notify other players
    broadcast({
      type: 'playerLeft',
      playerId: playerId
    });
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error for player ${playerId}:`, error);
  });
});

server.listen(PORT, () => {
  console.log(`🎮 2D MMO Server running on http://localhost:${PORT}`);
});
