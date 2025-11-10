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

## Deploy to the Cloud (Free Hosting)

### Option 1: Deploy to Render (Recommended)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

1. Click the "Deploy to Render" button above (or go to [render.com](https://render.com))
2. Sign up/login to Render
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Render will automatically detect the `render.yaml` configuration
6. Click "Create Web Service"
7. Wait a few minutes for deployment
8. Your game will be live at `https://your-app-name.onrender.com`

### Option 2: Deploy to Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

1. Click the button above or go to [railway.app](https://railway.app)
2. Sign up/login with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Railway will automatically deploy using the `railway.json` configuration
6. Your game will be live at the provided URL

### Option 3: Deploy to Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login to Fly.io
flyctl auth login

# Launch your app
flyctl launch

# Deploy
flyctl deploy
```

### Option 4: Deploy with Docker

```bash
# Build the Docker image
docker build -t 2d-mmo .

# Run the container
docker run -p 3000:3000 2d-mmo
```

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
