# 🔨 Whack-a-Cube Multiplayer

A real-time multiplayer 3D whack-a-mole style game built with Three.js and Socket.IO.

![Game Preview](https://img.shields.io/badge/multiplayer-real--time-brightgreen) ![Node.js](https://img.shields.io/badge/node-%3E%3D18-blue) ![Socket.IO](https://img.shields.io/badge/socket.io-4.5-orange)

## 🎮 Features

- **Real-time Multiplayer** - Play with friends in synchronized sessions
- **3D Graphics** - Built with Three.js for smooth 3D gameplay
- **Session-based** - Unique 6-character session codes for easy joining
- **Live Leaderboard** - See all players' scores and lives in real-time
- **Two Cube Types:**
  - 🟢 **Green cubes** - Hit these to score points!
  - 🔴 **Red cubes** - Avoid these! Each hit costs a life (3 lives total)
- **Physics-based Hammer** - Gravity-driven hammer mechanics with anticipation animation
- **Mobile Friendly** - Touch controls supported
- **Tweakable Settings** - dat.GUI panel for adjusting game parameters

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/flexiboyz/whack-cube-multiplayer.git
cd whack-cube-multiplayer

# Install dependencies
npm install

# Start the server
npm start
```

The game will be available at:
- **Local:** http://localhost:3000
- **Network:** http://YOUR_LOCAL_IP:3000

## 🎯 How to Play

1. **Create a Session**
   - Enter your name (optional)
   - Click "Create New Game"
   - Share the session code with friends

2. **Join a Session**
   - Enter your name (optional)
   - Enter a friend's session code
   - Click "Join Game"

3. **Game Controls**
   - **Mouse/Touch down** - Raise the hammer (anticipation)
   - **Mouse/Touch up** - Drop the hammer
   - **Objective** - Hit green cubes, avoid red cubes!

## 🛠️ Technical Stack

- **Frontend:**
  - Three.js (3D graphics)
  - Socket.IO client (real-time communication)
  - dat.GUI (parameter tweaking)
  - Vanilla JavaScript

- **Backend:**
  - Node.js
  - Express
  - Socket.IO server
  - In-memory session management

## 📁 Project Structure

```
whack-cube-multiplayer/
├── server.js          # Node.js + Socket.IO server
├── lobby.html         # Session creation/joining lobby
├── game.html          # Main game interface
├── index.html         # Redirect to lobby
└── package.json       # Dependencies
```

## 🎛️ Game Parameters

Use the dat.GUI panel in-game to tweak:

**Hammer Settings:**
- Gravity (-0.1 to -0.005)
- Raise Speed (0.05 to 0.5)

**Cube Settings:**
- Pop Speed (0.01 to 0.2)
- Stay Duration (0.5-5 seconds)
- Spawn Delay Min/Max (1-10 seconds)

## 🌐 Multiplayer Architecture

- **Session Management:** Unique slug-based sessions with 30-second grace period
- **Real-time Sync:** Server-authoritative cube spawning ensures all players see the same game state
- **Hit Detection:** Client-side detection with server-side score/life management
- **Auto-cleanup:** Empty sessions are automatically removed after 30 seconds

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📝 License

MIT License - feel free to use this project however you'd like!

## 🦞 Created By

Built with OpenClaw - an autonomous AI agent framework.

---

**Have fun whacking cubes!** 🔨🎮
