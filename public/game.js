// Game constants
const TILE_SIZE = 32;
const WORLD_WIDTH = 30;
const WORLD_HEIGHT = 20;

// Game state
let canvas, ctx;
let ws;
let myPlayerId = null;
let myPlayer = null;
let players = new Map();
let keys = {};

// Tile types
const TILES = {
    GRASS: { color: '#7cb342', name: 'grass' },
    DIRT: { color: '#8d6e63', name: 'dirt' },
    WATER: { color: '#42a5f5', name: 'water' },
    STONE: { color: '#78909c', name: 'stone' }
};

// Generate a simple tile map
let worldMap = [];
function generateWorld() {
    for (let y = 0; y < WORLD_HEIGHT; y++) {
        worldMap[y] = [];
        for (let x = 0; x < WORLD_WIDTH; x++) {
            const rand = Math.random();
            if (rand < 0.7) {
                worldMap[y][x] = TILES.GRASS;
            } else if (rand < 0.85) {
                worldMap[y][x] = TILES.DIRT;
            } else if (rand < 0.95) {
                worldMap[y][x] = TILES.STONE;
            } else {
                worldMap[y][x] = TILES.WATER;
            }
        }
    }
}

// Initialize the game
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    canvas.width = WORLD_WIDTH * TILE_SIZE;
    canvas.height = WORLD_HEIGHT * TILE_SIZE;

    generateWorld();
    setupWebSocket();
    setupEventListeners();
    setupChat();

    gameLoop();
}

// WebSocket setup
function setupWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;

    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        console.log('Connected to server');
        addSystemMessage('Connected to server');
    };

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleServerMessage(data);
    };

    ws.onclose = () => {
        console.log('Disconnected from server');
        addSystemMessage('Disconnected from server');
    };

    ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        addSystemMessage('Connection error');
    };
}

// Handle messages from server
function handleServerMessage(data) {
    switch (data.type) {
        case 'init':
            myPlayerId = data.playerId;
            myPlayer = data.player;

            // Add all existing players
            data.players.forEach(player => {
                players.set(player.id, player);
            });

            updatePlayerInfo();
            renderInventory(myPlayer.inventory);
            addSystemMessage(`Welcome, ${myPlayer.name}!`);
            break;

        case 'playerJoined':
            players.set(data.player.id, data.player);
            updatePlayerInfo();
            addSystemMessage(`${data.player.name} joined the game`);
            break;

        case 'playerLeft':
            const leftPlayer = players.get(data.playerId);
            if (leftPlayer) {
                addSystemMessage(`${leftPlayer.name} left the game`);
                players.delete(data.playerId);
                updatePlayerInfo();
            }
            break;

        case 'playerMoved':
            const player = players.get(data.playerId);
            if (player) {
                player.x = data.x;
                player.y = data.y;
            }
            break;

        case 'chat':
            addChatMessage(data.playerName, data.message);
            break;
    }
}

// Event listeners
function setupEventListeners() {
    // Keyboard controls
    window.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;

        // Prevent arrow keys from scrolling
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
    });
}

// Handle player movement
function handleMovement() {
    if (!myPlayer) return;

    let newX = myPlayer.x;
    let newY = myPlayer.y;

    if (keys['w'] || keys['arrowup']) newY--;
    if (keys['s'] || keys['arrowdown']) newY++;
    if (keys['a'] || keys['arrowleft']) newX--;
    if (keys['d'] || keys['arrowright']) newX++;

    // Boundary checking
    newX = Math.max(0, Math.min(WORLD_WIDTH - 1, newX));
    newY = Math.max(0, Math.min(WORLD_HEIGHT - 1, newY));

    // Check if position changed
    if (newX !== myPlayer.x || newY !== myPlayer.y) {
        myPlayer.x = newX;
        myPlayer.y = newY;

        // Send movement to server
        ws.send(JSON.stringify({
            type: 'move',
            x: newX,
            y: newY
        }));
    }
}

// Render the game
function render() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw tiles
    for (let y = 0; y < WORLD_HEIGHT; y++) {
        for (let x = 0; x < WORLD_WIDTH; x++) {
            const tile = worldMap[y][x];
            ctx.fillStyle = tile.color;
            ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);

            // Draw grid
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
    }

    // Draw all players
    players.forEach((player) => {
        drawPlayer(player, player.id === myPlayerId);
    });
}

// Draw a player
function drawPlayer(player, isMe) {
    const x = player.x * TILE_SIZE;
    const y = player.y * TILE_SIZE;

    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(
        x + TILE_SIZE / 2,
        y + TILE_SIZE - 4,
        TILE_SIZE / 3,
        TILE_SIZE / 6,
        0, 0, Math.PI * 2
    );
    ctx.fill();

    // Draw player body
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(
        x + TILE_SIZE / 2,
        y + TILE_SIZE / 2,
        TILE_SIZE / 3,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Draw outline for current player
    if (isMe) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.lineWidth = 1;
    }

    // Draw player name
    ctx.fillStyle = '#000';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(player.name, x + TILE_SIZE / 2, y - 5);
}

// Game loop
let lastTime = 0;
const moveDelay = 150; // milliseconds between moves
let lastMoveTime = 0;

function gameLoop(currentTime = 0) {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    // Handle movement with delay
    if (currentTime - lastMoveTime > moveDelay) {
        handleMovement();
        lastMoveTime = currentTime;
    }

    render();
    requestAnimationFrame(gameLoop);
}

// Update player info display
function updatePlayerInfo() {
    if (myPlayer) {
        document.getElementById('playerName').textContent = myPlayer.name;
    }
    document.getElementById('playerCount').textContent = `Players: ${players.size}`;
}

// Chat system
function setupChat() {
    const chatInput = document.getElementById('chatInput');
    const chatSend = document.getElementById('chatSend');

    function sendMessage() {
        const message = chatInput.value.trim();
        if (message && ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'chat',
                message: message
            }));
            chatInput.value = '';
        }
    }

    chatSend.addEventListener('click', sendMessage);

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

function addChatMessage(sender, message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageEl = document.createElement('div');
    messageEl.className = 'chat-message';

    const senderEl = document.createElement('span');
    senderEl.className = 'sender';
    senderEl.textContent = sender + ':';

    const textEl = document.createElement('span');
    textEl.className = 'text';
    textEl.textContent = message;

    messageEl.appendChild(senderEl);
    messageEl.appendChild(textEl);
    chatMessages.appendChild(messageEl);

    // Auto scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Limit chat history
    while (chatMessages.children.length > 50) {
        chatMessages.removeChild(chatMessages.firstChild);
    }
}

function addSystemMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageEl = document.createElement('div');
    messageEl.className = 'chat-message system';
    messageEl.textContent = message;
    chatMessages.appendChild(messageEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Inventory system
function renderInventory(inventory) {
    const inventoryGrid = document.getElementById('inventoryGrid');
    inventoryGrid.innerHTML = '';

    inventory.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'inventory-item';

        const iconEl = document.createElement('div');
        iconEl.className = 'icon';
        iconEl.textContent = item.icon;

        const nameEl = document.createElement('div');
        nameEl.className = 'name';
        nameEl.textContent = item.name;

        itemEl.appendChild(iconEl);
        itemEl.appendChild(nameEl);

        itemEl.addEventListener('click', () => {
            addSystemMessage(`You selected: ${item.name}`);
        });

        inventoryGrid.appendChild(itemEl);
    });
}

// Start the game when page loads
window.addEventListener('load', init);
