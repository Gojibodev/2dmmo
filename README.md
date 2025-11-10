# 2D MMO Game

A multiplayer 2D tile-based game with real-time chat and inventory system built with WebSockets.

## Features

- **Multiplayer Support**: Real-time multiplayer with WebSocket connections
- **2D Tile-Based World**: Beautiful procedurally generated tile map with grass, dirt, stone, and water
- **Player Movement**: Smooth WASD/Arrow key controls
- **Real-time Chat**: Chat with other players in real-time
- **Inventory System**: Each player has a personal inventory with items
- **Responsive Design**: Works on different screen sizes

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

### Running the Game

Start the server:
```bash
npm start
```

The game will be available at `http://localhost:3000`

### How to Play

1. Open `http://localhost:3000` in your web browser
2. Use **WASD** or **Arrow Keys** to move your player
3. Type messages in the chat box to communicate with other players
4. Click on inventory items to select them
5. Open multiple browser windows/tabs to test multiplayer functionality

## Technical Stack

- **Backend**: Node.js, Express, WebSocket (ws)
- **Frontend**: Vanilla JavaScript, HTML5 Canvas, CSS3
- **Real-time Communication**: WebSocket protocol

## Project Structure

```
2dmmo/
├── server.js           # WebSocket server and game logic
├── public/
│   ├── index.html     # Main game page
│   ├── style.css      # Game styling
│   └── game.js        # Client-side game logic and rendering
├── package.json
└── README.md
```

## Features Implemented

- ✅ Multiplayer connection with WebSocket
- ✅ 2D tile-based rendering
- ✅ Player movement and synchronization
- ✅ Real-time chat system
- ✅ Inventory management
- ✅ Multiple player support
- ✅ Responsive UI design

## Future Enhancements

- Item pickup and drop mechanics
- Player interactions
- More tile types and world generation
- Player stats and progression
- Combat system
- Persistent data storage

## License

MIT
