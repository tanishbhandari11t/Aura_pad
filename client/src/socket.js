import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

// Create socket instance with auto-reconnection
export const socket = io(SERVER_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
});

// Connection state management
let isConnecting = false;
let connectionPromise = null;

export const connectSocket = () => {
  if (socket.connected) {
    return Promise.resolve(socket);
  }

  if (isConnecting && connectionPromise) {
    return connectionPromise;
  }

  isConnecting = true;
  connectionPromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      isConnecting = false;
      reject(new Error('Connection timeout'));
    }, 10000);

    socket.connect();

    socket.once('connect', () => {
      clearTimeout(timeout);
      isConnecting = false;
      console.log('⚡ Connected to Neural Link Server');
      resolve(socket);
    });

    socket.once('connect_error', (error) => {
      clearTimeout(timeout);
      isConnecting = false;
      console.error('❌ Connection failed:', error.message);
      reject(error);
    });
  });

  return connectionPromise;
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log('💔 Disconnected from Neural Link Server');
  }
};

// Event helpers
export const joinRoom = (roomId, username) => {
  socket.emit('join-room', { roomId, username });
};

export const sendCodeChange = (roomId, code) => {
  socket.emit('code-change', { roomId, code });
};

export const sendLanguageChange = (roomId, language) => {
  socket.emit('language-change', { roomId, language });
};

export const sendCursorUpdate = (roomId, position, username) => {
  socket.emit('cursor-update', { roomId, position, username });
};

export const sendTypingStart = (roomId, username) => {
  socket.emit('typing-start', { roomId, username });
};

export const sendTypingStop = (roomId, username) => {
  socket.emit('typing-stop', { roomId, username });
};

export const sendMessage = (roomId, message, username) => {
  socket.emit('send-message', { roomId, message, username });
};

export default socket;
