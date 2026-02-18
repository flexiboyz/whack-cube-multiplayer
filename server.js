const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// Serve static files
app.use(express.static(__dirname));

// Game sessions
const sessions = new Map();

// Generate unique slug
function generateSlug() {
    return Math.random().toString(36).substring(2, 8);
}

// Session class
class GameSession {
    constructor(id) {
        this.id = id;
        this.players = new Map();
        this.currentCube = null;
        this.cubeSpawnTimeout = null;
        this.settings = {
            cubeSpawnDelayMin: 3000,
            cubeSpawnDelayMax: 5000,
            cubeStayDuration: 2000
        };
    }

    addPlayer(socketId, name) {
        this.players.set(socketId, {
            id: socketId,
            name: name || `Player ${this.players.size + 1}`,
            score: 0,
            lives: 3,
            isGameOver: false
        });
        
        // Start cube spawning if first player
        if (this.players.size === 1) {
            this.scheduleNextCube();
        }
    }

    removePlayer(socketId) {
        this.players.delete(socketId);
        
        // Stop spawning if no players
        if (this.players.size === 0 && this.cubeSpawnTimeout) {
            clearTimeout(this.cubeSpawnTimeout);
            this.cubeSpawnTimeout = null;
        }
    }

    scheduleNextCube() {
        if (this.players.size === 0) return;
        
        const delay = this.settings.cubeSpawnDelayMin + 
                     Math.random() * (this.settings.cubeSpawnDelayMax - this.settings.cubeSpawnDelayMin);
        
        this.cubeSpawnTimeout = setTimeout(() => {
            this.spawnCube();
        }, delay);
    }

    spawnCube() {
        const isRed = Math.random() > 0.7;
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 0.8;
        
        this.currentCube = {
            isRed,
            x: Math.cos(angle) * distance,
            z: Math.sin(angle) * distance,
            spawnTime: Date.now(),
            hitBy: null
        };
        
        // Broadcast to all players in session
        io.to(this.id).emit('cubeSpawned', this.currentCube);
        
        // Auto-hide after stay duration
        setTimeout(() => {
            if (this.currentCube && !this.currentCube.hitBy) {
                this.currentCube = null;
                io.to(this.id).emit('cubeHidden');
                this.scheduleNextCube();
            }
        }, this.settings.cubeStayDuration);
    }

    handleHit(socketId) {
        if (!this.currentCube || this.currentCube.hitBy) return;
        
        const player = this.players.get(socketId);
        if (!player || player.isGameOver) return;
        
        this.currentCube.hitBy = socketId;
        
        if (this.currentCube.isRed) {
            player.lives--;
            if (player.lives <= 0) {
                player.isGameOver = true;
            }
        } else {
            player.score++;
        }
        
        // Broadcast hit and updated scores
        io.to(this.id).emit('cubeHit', {
            playerId: socketId,
            isRed: this.currentCube.isRed,
            players: Array.from(this.players.values())
        });
        
        this.currentCube = null;
        this.scheduleNextCube();
    }

    getState() {
        return {
            id: this.id,
            players: Array.from(this.players.values()),
            currentCube: this.currentCube
        };
    }
}

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Create new session (don't add player yet, they'll join from game page)
    socket.on('createSession', (playerName) => {
        const sessionId = generateSlug();
        const session = new GameSession(sessionId);
        sessions.set(sessionId, session);
        
        console.log(`✅ Session created: ${sessionId}, total sessions: ${sessions.size}`);
        console.log(`   Active sessions: [${Array.from(sessions.keys()).join(', ')}]`);
        
        socket.emit('sessionCreated', {
            sessionId
        });
    });
    
    // Join existing session
    socket.on('joinSession', ({ sessionId, playerName }) => {
        console.log(`Join attempt: ${playerName} -> ${sessionId}, sessions:`, Array.from(sessions.keys()));
        
        const session = sessions.get(sessionId);
        
        if (!session) {
            console.log(`Session ${sessionId} not found!`);
            socket.emit('error', { message: 'Session not found' });
            return;
        }
        
        socket.join(sessionId);
        session.addPlayer(socket.id, playerName);
        socket.sessionId = sessionId;
        
        console.log(`${playerName || socket.id} joined session ${sessionId}, players: ${session.players.size}`);
        
        socket.emit('sessionJoined', {
            sessionId,
            state: session.getState()
        });
        
        // Notify other players
        socket.to(sessionId).emit('playerJoined', {
            players: Array.from(session.players.values())
        });
    });
    
    // Handle cube hit
    socket.on('cubeHit', () => {
        const session = sessions.get(socket.sessionId);
        if (session) {
            session.handleHit(socket.id);
        }
    });
    
    // Disconnect
    socket.on('disconnect', () => {
        const session = sessions.get(socket.sessionId);
        if (session) {
            session.removePlayer(socket.id);
            
            // Notify other players
            io.to(socket.sessionId).emit('playerLeft', {
                playerId: socket.id,
                players: Array.from(session.players.values())
            });
            
            // Delete empty sessions after a delay (give time for reconnection)
            if (session.players.size === 0) {
                setTimeout(() => {
                    const stillEmpty = sessions.get(socket.sessionId);
                    if (stillEmpty && stillEmpty.players.size === 0) {
                        sessions.delete(socket.sessionId);
                        console.log(`Session ${socket.sessionId} deleted (no players)`);
                    }
                }, 30000); // 30 second grace period
            }
        }
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🎮 Multiplayer server running on http://localhost:${PORT}`);
    console.log(`🌐 Network: http://192.168.68.103:${PORT}`);
});
