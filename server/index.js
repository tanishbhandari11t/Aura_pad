const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Configure CORS for Socket.io
const ALLOWED_ORIGINS = process.env.CLIENT_URL 
  ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000']
  : '*';

const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST'],
  },
});

app.use(cors({
  origin: ALLOWED_ORIGINS,
}));

// Room Management - The Neural Link Core
// roomId -> { files: Map<filename, {content, language}>, users: Map<socketId, username>, activeFile: string }
const rooms = new Map();

// Default file content
const DEFAULT_FILE = {
  name: 'main.js',
  content: '// Welcome to Aura-Pad\n// Start coding collaboratively...\n\nfunction hello() {\n  console.log("Hello, Matrix!");\n}\n',
  language: 'javascript'
};

// Helper function to get room data
const getOrCreateRoom = (roomId) => {
  if (!rooms.has(roomId)) {
    const files = new Map();
    files.set(DEFAULT_FILE.name, { content: DEFAULT_FILE.content, language: DEFAULT_FILE.language });
    rooms.set(roomId, {
      files,
      users: new Map(),
      activeFile: DEFAULT_FILE.name,
    });
  }
  return rooms.get(roomId);
};

// Get users array from room
const getUsersInRoom = (roomId) => {
  const room = rooms.get(roomId);
  if (!room) return [];
  return Array.from(room.users.values());
};

// Get files as array
const getFilesArray = (room) => {
  const filesArray = [];
  room.files.forEach((data, name) => {
    filesArray.push({ name, content: data.content, language: data.language });
  });
  return filesArray;
};

// Socket.io Connection Handler
io.on('connection', (socket) => {
  console.log(`⚡ New connection: ${socket.id}`);

  let currentRoom = null;
  let currentUsername = null;

  // Handle user joining a room
  socket.on('join-room', ({ roomId, username }) => {
    currentRoom = roomId;
    currentUsername = username;

    // Join the Socket.io room
    socket.join(roomId);

    // Add user to room data
    const room = getOrCreateRoom(roomId);
    room.users.set(socket.id, username);

    console.log(`🎮 ${username} joined room: ${roomId}`);

    // Send current state to the joining user
    const activeFileData = room.files.get(room.activeFile);
    socket.emit('sync-state', {
      files: getFilesArray(room),
      activeFile: room.activeFile,
      code: activeFileData?.content || '',
      language: activeFileData?.language || 'javascript',
      users: getUsersInRoom(roomId),
    });

    // Broadcast to others that a new user joined
    socket.to(roomId).emit('user-joined', {
      username,
      users: getUsersInRoom(roomId),
    });
  });

  // Handle code changes
  socket.on('code-change', ({ roomId, code, filename }) => {
    const room = rooms.get(roomId);
    if (room && room.files.has(filename)) {
      const file = room.files.get(filename);
      file.content = code;
      // Broadcast to all others in the room
      socket.to(roomId).emit('code-update', { code, filename });
    }
  });

  // Handle language changes
  socket.on('language-change', ({ roomId, language, filename }) => {
    const room = rooms.get(roomId);
    if (room && room.files.has(filename)) {
      const file = room.files.get(filename);
      file.language = language;
      socket.to(roomId).emit('language-update', { language, filename });
    }
  });

  // Handle file creation
  socket.on('create-file', ({ roomId, filename, language, content }) => {
    const room = rooms.get(roomId);
    if (room && !room.files.has(filename)) {
      room.files.set(filename, { content: content || '', language: language || 'javascript' });
      io.to(roomId).emit('file-created', { filename, language: language || 'javascript', content: content || '', files: getFilesArray(room) });
      console.log(`📄 File created: ${filename} in room ${roomId}`);
    }
  });

  // Handle file deletion
  socket.on('delete-file', ({ roomId, filename }) => {
    const room = rooms.get(roomId);
    if (room && room.files.has(filename) && room.files.size > 1) {
      room.files.delete(filename);
      // If deleting active file, switch to first available
      if (room.activeFile === filename) {
        room.activeFile = room.files.keys().next().value;
      }
      io.to(roomId).emit('file-deleted', { filename, activeFile: room.activeFile, files: getFilesArray(room) });
      console.log(`🗑️ File deleted: ${filename} in room ${roomId}`);
    }
  });

  // Handle active file change
  socket.on('switch-file', ({ roomId, filename }) => {
    const room = rooms.get(roomId);
    if (room && room.files.has(filename)) {
      room.activeFile = filename;
      const fileData = room.files.get(filename);
      // Send content back to the requesting user
      socket.emit('file-content', { 
        filename, 
        content: fileData.content, 
        language: fileData.language 
      });
      socket.to(roomId).emit('file-switched', { filename });
    }
  });

  // Handle cursor position updates (for showing other users' cursors)
  socket.on('cursor-update', ({ roomId, position, username }) => {
    socket.to(roomId).emit('cursor-position', { 
      socketId: socket.id,
      position,
      username,
    });
  });

  // Handle typing indicator
  socket.on('typing-start', ({ roomId, username }) => {
    socket.to(roomId).emit('user-typing', { username, isTyping: true });
  });

  socket.on('typing-stop', ({ roomId, username }) => {
    socket.to(roomId).emit('user-typing', { username, isTyping: false });
  });

  // Handle chat messages
  socket.on('send-message', ({ roomId, message, username }) => {
    io.to(roomId).emit('receive-message', {
      id: Date.now(),
      username,
      message,
      timestamp: new Date().toISOString(),
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`💔 Disconnected: ${socket.id}`);

    if (currentRoom && currentUsername) {
      const room = rooms.get(currentRoom);
      if (room) {
        room.users.delete(socket.id);

        // Notify others
        socket.to(currentRoom).emit('user-left', {
          username: currentUsername,
          users: getUsersInRoom(currentRoom),
        });

        // Clean up empty rooms
        if (room.users.size === 0) {
          rooms.delete(currentRoom);
          console.log(`🗑️ Room ${currentRoom} deleted (empty)`);
        }
      }
    }
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error(`❌ Socket error: ${error.message}`);
  });
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: '⚡ Aura-Pad Neural Link Server Active',
    rooms: rooms.size,
    connections: io.engine.clientsCount,
  });
});

// Get room info endpoint
app.get('/room/:roomId', (req, res) => {
  const room = rooms.get(req.params.roomId);
  if (room) {
    res.json({
      exists: true,
      userCount: room.users.size,
      users: getUsersInRoom(req.params.roomId),
    });
  } else {
    res.json({ exists: false });
  }
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   ⚡ AURA-PAD NEURAL LINK SERVER ⚡                       ║
║                                                          ║
║   Status: ONLINE                                         ║
║   Port: ${PORT}                                            ║
║   Mode: Real-time Collaboration                          ║
║                                                          ║
║   Ready to accept connections...                         ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
  `);
});
