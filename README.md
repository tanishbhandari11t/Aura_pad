# ⚡ Aura-Pad

**Real-time Collaborative Code Editor with Cyberpunk Aesthetics**

Code, Chat, and Collaborate. It's All in Sync.

![Aura-Pad](https://img.shields.io/badge/Status-Active-00ff41?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)

---

## 🎮 Features

### Core Features
- **Real-time Code Synchronization** - See changes instantly as others type
- **Multi-user Collaboration** - Work with multiple users in the same room
- **Room-based Sessions** - Create or join rooms with unique IDs
- **Live User Presence** - See who's online and who's typing

### The Neural Link
- **Connection Flow** - Persistent WebSocket connection between frontend and backend
- **Room Management** - Users organized into rooms with unique IDs
- **Real-time Events** - Broadcasting code changes to all room members
- **State Synchronization** - All users always have the latest code
- **Error Handling** - Automatic reconnection and cleanup

### UI Features
- **Cyberpunk Aesthetic** - Neon glow effects, glassmorphism, dark theme
- **Monaco Editor** - VS Code-like editing experience
- **Syntax Highlighting** - Support for multiple languages
- **Live Chat** - Communicate with collaborators
- **Stealth Mode** - Distraction-free dark mode (local only)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Installation

1. **Clone or navigate to the project folder:**
   ```bash
   cd AuraPad
   ```

2. **Install server dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies:**
   ```bash
   cd ../client
   npm install
   ```

### Running the Application

1. **Start the Backend Server:**
   ```bash
   cd server
   npm run dev
   ```
   The server will start on `http://localhost:5000`

2. **Start the Frontend Client (in a new terminal):**
   ```bash
   cd client
   npm run dev
   ```
   The client will start on `http://localhost:5173`

---

## 🎯 How to Use

### The Handshake (Testing Real-time Collaboration)

1. Open two browser tabs pointing to `http://localhost:5173`

2. **In Tab 1:**
   - Enter username: "Neo"
   - Click "Generate Unique Room ID"
   - Click "Join Room"

3. **In Tab 2:**
   - Enter username: "Trinity"
   - Enter the same Room ID from Tab 1
   - Click "Join Room"

4. **Result:** Neo will see "Trinity" appear in the Users sidebar!

5. **The Stealth Test:**
   - Trinity clicks the moon icon (Stealth Mode)
   - Her screen goes pitch black with minimal styling
   - Neo's screen stays in the original neon theme
   - Both can still edit the same code in real-time!

---

## 🎨 UI Guide

### Cyberpunk Color Palette
- **Primary:** `#00ff41` (Matrix Green)
- **Secondary:** `#ff003c` (Cyberpunk Red)
- **Accent:** `#00d4ff` (Neon Cyan)
- **Background:** `#020202` (Pitch Black)

### Effects
- Glowing text shadows
- Glassmorphism cards
- Scan line animation
- Glitch text effect on logo
- Pulse animations on active elements

---

## 📁 Project Structure

```
AuraPad/
├── server/                 # Backend
│   ├── index.js           # Express + Socket.io server
│   └── package.json
│
├── client/                 # Frontend
│   ├── public/
│   │   └── vite.svg       # App icon
│   ├── src/
│   │   ├── components/
│   │   │   ├── JoinScreen.jsx      # Landing/join page
│   │   │   └── EditorScreen.jsx    # Main editor view
│   │   ├── App.jsx        # Main app component
│   │   ├── main.jsx       # Entry point
│   │   ├── index.css      # Cyberpunk styles
│   │   └── socket.js      # Socket.io client config
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 🔧 Supported Languages

- JavaScript
- TypeScript
- Python
- Java
- C++
- C#
- Go
- Rust
- HTML
- CSS
- JSON
- Markdown

---

## 🛡️ Socket Events

### Client → Server
| Event | Description |
|-------|-------------|
| `join-room` | Join a room with roomId and username |
| `code-change` | Send code changes to room |
| `language-change` | Change programming language |
| `typing-start` | Notify typing started |
| `typing-stop` | Notify typing stopped |
| `send-message` | Send chat message |

### Server → Client
| Event | Description |
|-------|-------------|
| `sync-state` | Receive initial room state |
| `user-joined` | New user joined notification |
| `user-left` | User left notification |
| `code-update` | Receive code changes |
| `language-update` | Receive language changes |
| `user-typing` | Typing indicator |
| `receive-message` | Receive chat message |

---

## 🌟 Stealth Mode

Stealth Mode is a unique feature that provides a distraction-free environment:

- **Visual:** Screen desaturates and goes pitch black
- **Local Only:** Your theme change doesn't affect other users
- **Still Synced:** Code changes still sync in real-time
- **UI Hidden:** Typing indicators hidden locally

Toggle it with the moon/sun icon in the header!

---

## 📝 License

MIT License - Feel free to use and modify!

---

<div align="center">

**Built with ⚡ by the Neural Link**

*Code, Chat, and Collaborate. It's All in Sync.*

</div>
