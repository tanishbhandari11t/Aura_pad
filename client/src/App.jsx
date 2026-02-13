import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import JoinScreen from './components/JoinScreen';
import EditorScreen from './components/EditorScreen';
import { socket, connectSocket, disconnectSocket } from './socket';

function App() {
  const [view, setView] = useState('join'); // 'join' | 'editor'
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');
  const [users, setUsers] = useState([]);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [isStealth, setIsStealth] = useState(false);
  // Multi-file support
  const [files, setFiles] = useState([{ name: 'main.js', content: '', language: 'javascript' }]);
  const [activeFile, setActiveFile] = useState('main.js');

  // Handle connection events
  useEffect(() => {
    const onConnect = () => {
      setIsConnected(true);
      setConnectionError(null);
      console.log('⚡ Socket connected');
    };

    const onDisconnect = (reason) => {
      setIsConnected(false);
      console.log('💔 Socket disconnected:', reason);
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, try to reconnect
        socket.connect();
      }
    };

    const onConnectError = (error) => {
      setConnectionError(error.message);
      console.error('❌ Connection error:', error.message);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
    };
  }, []);

  // Handle room events
  useEffect(() => {
    const onSyncState = ({ code: syncedCode, language: syncedLang, users: syncedUsers, files: syncedFiles, activeFile: syncedActiveFile }) => {
      if (syncedFiles) {
        setFiles(syncedFiles);
        setActiveFile(syncedActiveFile || syncedFiles[0]?.name || 'main.js');
        const active = syncedFiles.find(f => f.name === (syncedActiveFile || syncedFiles[0]?.name));
        if (active) {
          setCode(active.content);
          setLanguage(active.language);
        }
      } else {
        setCode(syncedCode);
        setLanguage(syncedLang);
      }
      setUsers(syncedUsers);
    };

    const onUserJoined = ({ username: newUser, users: updatedUsers }) => {
      setUsers(updatedUsers);
      console.log(`🎮 ${newUser} joined the room`);
    };

    const onUserLeft = ({ username: leftUser, users: updatedUsers }) => {
      setUsers(updatedUsers);
      console.log(`👋 ${leftUser} left the room`);
    };

    const onCodeUpdate = ({ code: newCode, filename }) => {
      if (filename === activeFile) {
        setCode(newCode);
      }
      setFiles(prev => prev.map(f => f.name === filename ? { ...f, content: newCode } : f));
    };

    const onLanguageUpdate = ({ language: newLang, filename }) => {
      if (filename === activeFile) {
        setLanguage(newLang);
      }
      setFiles(prev => prev.map(f => f.name === filename ? { ...f, language: newLang } : f));
    };

    const onFileCreated = ({ filename, language: lang, content, files: updatedFiles }) => {
      setFiles(updatedFiles);
      // Also update local files array with the content
      console.log(`📄 File created: ${filename} with content length: ${content?.length || 0}`);
    };

    const onFileContent = ({ filename, content, language: lang }) => {
      // Server sent us the file content - update our state
      setFiles(prev => prev.map(f => 
        f.name === filename ? { ...f, content, language: lang } : f
      ));
      setCode(content);
      setLanguage(lang);
    };

    const onFileDeleted = ({ filename, activeFile: newActiveFile, files: updatedFiles }) => {
      setFiles(updatedFiles);
      if (activeFile === filename) {
        setActiveFile(newActiveFile);
        const newFile = updatedFiles.find(f => f.name === newActiveFile);
        if (newFile) {
          setCode(newFile.content);
          setLanguage(newFile.language);
        }
      }
    };

    const onFileSwitched = ({ filename }) => {
      // Another user switched files - we can optionally follow or ignore
    };

    socket.on('sync-state', onSyncState);
    socket.on('user-joined', onUserJoined);
    socket.on('user-left', onUserLeft);
    socket.on('code-update', onCodeUpdate);
    socket.on('language-update', onLanguageUpdate);
    socket.on('file-created', onFileCreated);
    socket.on('file-deleted', onFileDeleted);
    socket.on('file-switched', onFileSwitched);
    socket.on('file-content', onFileContent);

    return () => {
      socket.off('sync-state', onSyncState);
      socket.off('user-joined', onUserJoined);
      socket.off('user-left', onUserLeft);
      socket.off('code-update', onCodeUpdate);
      socket.off('language-update', onLanguageUpdate);
      socket.off('file-created', onFileCreated);
      socket.off('file-deleted', onFileDeleted);
      socket.off('file-switched', onFileSwitched);
      socket.off('file-content', onFileContent);
    };
  }, [activeFile]);

  // Join room handler
  const handleJoinRoom = useCallback(async (roomIdInput, usernameInput) => {
    try {
      setConnectionError(null);
      await connectSocket();
      
      setRoomId(roomIdInput);
      setUsername(usernameInput);
      
      socket.emit('join-room', { roomId: roomIdInput, username: usernameInput });
      setView('editor');
    } catch (error) {
      setConnectionError('Failed to connect to server. Please try again.');
    }
  }, []);

  // Leave room handler
  const handleLeaveRoom = useCallback(() => {
    disconnectSocket();
    setView('join');
    setRoomId('');
    setCode('');
    setUsers([]);
    setIsStealth(false);
    setFiles([{ name: 'main.js', content: '', language: 'javascript' }]);
    setActiveFile('main.js');
  }, []);

  // Code change handler - respects stealth mode
  const handleCodeChange = useCallback((newCode) => {
    setCode(newCode);
    // Update files array
    setFiles(prev => prev.map(f => f.name === activeFile ? { ...f, content: newCode } : f));
    // Only emit if NOT in stealth mode
    if (roomId && !isStealth) {
      socket.emit('code-change', { roomId, code: newCode, filename: activeFile });
    }
  }, [roomId, isStealth, activeFile]);

  // Language change handler - respects stealth mode
  const handleLanguageChange = useCallback((newLanguage) => {
    setLanguage(newLanguage);
    setFiles(prev => prev.map(f => f.name === activeFile ? { ...f, language: newLanguage } : f));
    // Only emit if NOT in stealth mode
    if (roomId && !isStealth) {
      socket.emit('language-change', { roomId, language: newLanguage, filename: activeFile });
    }
  }, [roomId, isStealth, activeFile]);

  // Create new file handler
  const handleCreateFile = useCallback((filename, lang = 'javascript', template = '') => {
    if (files.some(f => f.name === filename)) return; // File exists
    const newFile = { name: filename, content: template, language: lang };
    setFiles(prev => [...prev, newFile]);
    // Auto-switch to the new file
    setActiveFile(filename);
    setCode(template);
    setLanguage(lang);
    if (roomId) {
      socket.emit('create-file', { roomId, filename, language: lang, content: template });
    }
  }, [roomId, files]);

  // Delete file handler
  const handleDeleteFile = useCallback((filename) => {
    if (files.length <= 1) return; // Keep at least one file
    if (roomId) {
      socket.emit('delete-file', { roomId, filename });
    }
  }, [roomId, files.length]);

  // Switch file handler
  const handleSwitchFile = useCallback((filename) => {
    const file = files.find(f => f.name === filename);
    if (file) {
      setActiveFile(filename);
      setCode(file.content);
      setLanguage(file.language);
      if (roomId) {
        socket.emit('switch-file', { roomId, filename });
      }
    }
  }, [roomId, files]);

  // Toggle stealth mode
  const toggleStealth = useCallback(() => {
    setIsStealth(prev => !prev);
  }, []);

  return (
    <div className={`min-h-screen ${isStealth ? 'stealth-mode' : ''}`}>
      {/* Cyber Grid Background */}
      <div className="cyber-grid" />
      
      {/* Scan Line Effect */}
      <div className="scan-line" />

      <AnimatePresence mode="wait">
        {view === 'join' ? (
          <motion.div
            key="join"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <JoinScreen 
              onJoin={handleJoinRoom}
              error={connectionError}
            />
          </motion.div>
        ) : (
          <motion.div
            key="editor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <EditorScreen
              roomId={roomId}
              username={username}
              users={users}
              code={code}
              language={language}
              isConnected={isConnected}
              isStealth={isStealth}
              files={files}
              activeFile={activeFile}
              onCodeChange={handleCodeChange}
              onLanguageChange={handleLanguageChange}
              onLeaveRoom={handleLeaveRoom}
              onToggleStealth={toggleStealth}
              onCreateFile={handleCreateFile}
              onDeleteFile={handleDeleteFile}
              onSwitchFile={handleSwitchFile}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
