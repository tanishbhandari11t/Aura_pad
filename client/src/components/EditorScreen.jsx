import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Editor from '@monaco-editor/react';
import { 
  LogOut, 
  Users, 
  MessageSquare, 
  Copy, 
  Check, 
  Eye, 
  EyeOff,
  Wifi,
  WifiOff,
  ChevronDown,
  Send,
  X,
  Play,
  Square,
  Terminal,
  Trash2,
  Plus,
  File,
  FileCode
} from 'lucide-react';
import { socket } from '../socket';

// Judge0 Language IDs - https://ce.judge0.com/
const JUDGE0_LANGUAGES = {
  javascript: 63,  // JavaScript (Node.js)
  typescript: 74,  // TypeScript
  python: 71,      // Python 3
  java: 62,        // Java
  cpp: 54,         // C++ (GCC)
  csharp: 51,      // C#
  go: 60,          // Go
  rust: 73,        // Rust
  c: 50,           // C (GCC)
  ruby: 72,        // Ruby
  php: 68,         // PHP
  swift: 83,       // Swift
};

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript', runnable: true, ext: '.js' },
  { value: 'typescript', label: 'TypeScript', runnable: true, ext: '.ts' },
  { value: 'python', label: 'Python', runnable: true, ext: '.py' },
  { value: 'java', label: 'Java', runnable: true, ext: '.java' },
  { value: 'cpp', label: 'C++', runnable: true, ext: '.cpp' },
  { value: 'csharp', label: 'C#', runnable: true, ext: '.cs' },
  { value: 'go', label: 'Go', runnable: true, ext: '.go' },
  { value: 'rust', label: 'Rust', runnable: true, ext: '.rs' },
  { value: 'c', label: 'C', runnable: true, ext: '.c' },
  { value: 'ruby', label: 'Ruby', runnable: true, ext: '.rb' },
  { value: 'php', label: 'PHP', runnable: true, ext: '.php' },
  { value: 'html', label: 'HTML', runnable: true, ext: '.html' },
  { value: 'css', label: 'CSS', runnable: false, ext: '.css' },
  { value: 'json', label: 'JSON', runnable: false, ext: '.json' },
  { value: 'markdown', label: 'Markdown', runnable: false, ext: '.md' },
];

// Language templates
const LANGUAGE_TEMPLATES = {
  javascript: `// JavaScript - Aura-Pad
// Run with the Play button to see output

function greet(name) {
  return \`Hello, \${name}! Welcome to Aura-Pad\`;
}

// Example usage
console.log(greet("Developer"));
console.log("Ready to code collaboratively!");

// Try some calculations
const result = [1, 2, 3, 4, 5].reduce((a, b) => a + b, 0);
console.log("Sum of 1-5:", result);
`,
  typescript: `// TypeScript - Aura-Pad
// Run with the Play button to see output

interface User {
  name: string;
  role: string;
}

function greet(user: User): string {
  return \`Hello, \${user.name}! You are a \${user.role}\`;
}

const developer: User = {
  name: "Developer",
  role: "Code Ninja"
};

console.log(greet(developer));
console.log("TypeScript running in Aura-Pad!");
`,
  python: `# Python - Aura-Pad
# Run with the Play button to see output

def greet(name):
    return f"Hello, {name}! Welcome to Aura-Pad"

# Example usage
print(greet("Developer"))
print("Ready to code collaboratively!")

# Try some calculations
numbers = [1, 2, 3, 4, 5]
result = sum(numbers)
print(f"Sum of 1-5: {result}")

# List comprehension example
squares = [x**2 for x in numbers]
print(f"Squares: {squares}")
`,
  java: `// Java - Aura-Pad
// Note: Java requires external compiler

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Aura-Pad!");
        
        // Example: Calculate sum
        int sum = 0;
        for (int i = 1; i <= 5; i++) {
            sum += i;
        }
        System.out.println("Sum of 1-5: " + sum);
    }
}
`,
  cpp: `// C++ - Aura-Pad
// Note: C++ requires external compiler

#include <iostream>
#include <vector>
using namespace std;

int main() {
    cout << "Hello from Aura-Pad!" << endl;
    
    // Example: Calculate sum
    vector<int> numbers = {1, 2, 3, 4, 5};
    int sum = 0;
    for (int n : numbers) {
        sum += n;
    }
    cout << "Sum of 1-5: " << sum << endl;
    
    return 0;
}
`,
  csharp: `// C# - Aura-Pad
// Note: C# requires external compiler

using System;
using System.Linq;

class Program {
    static void Main() {
        Console.WriteLine("Hello from Aura-Pad!");
        
        // Example: Calculate sum using LINQ
        int[] numbers = {1, 2, 3, 4, 5};
        int sum = numbers.Sum();
        Console.WriteLine($"Sum of 1-5: {sum}");
    }
}
`,
  go: `// Go - Aura-Pad
// Note: Go requires external compiler

package main

import "fmt"

func main() {
    fmt.Println("Hello from Aura-Pad!")
    
    // Example: Calculate sum
    numbers := []int{1, 2, 3, 4, 5}
    sum := 0
    for _, n := range numbers {
        sum += n
    }
    fmt.Printf("Sum of 1-5: %d\\n", sum)
}
`,
  rust: `// Rust - Aura-Pad
// Note: Rust requires external compiler

fn main() {
    println!("Hello from Aura-Pad!");
    
    // Example: Calculate sum
    let numbers = vec![1, 2, 3, 4, 5];
    let sum: i32 = numbers.iter().sum();
    println!("Sum of 1-5: {}", sum);
}
`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Aura-Pad HTML</title>
    <style>
        body {
            font-family: 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #0a0a0a, #1a1a2e);
            color: #00ff41;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        .container {
            text-align: center;
            padding: 2rem;
            border: 2px solid #00ff41;
            border-radius: 12px;
            box-shadow: 0 0 20px rgba(0, 255, 65, 0.3);
        }
        h1 { margin-bottom: 1rem; }
        button {
            background: #00ff41;
            color: #0a0a0a;
            border: none;
            padding: 12px 24px;
            font-size: 1rem;
            cursor: pointer;
            border-radius: 6px;
            margin-top: 1rem;
        }
        button:hover { opacity: 0.8; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to Aura-Pad</h1>
        <p>Real-time collaborative coding</p>
        <button onclick="alert('Hello from Aura-Pad!')">Click Me</button>
    </div>
</body>
</html>
`,
  css: `/* CSS - Aura-Pad */
/* Cyberpunk Theme Styles */

:root {
  --primary: #00ff41;
  --secondary: #ff003c;
  --background: #0a0a0a;
  --text: #ffffff;
}

body {
  background-color: var(--background);
  color: var(--text);
  font-family: 'JetBrains Mono', monospace;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.neon-text {
  color: var(--primary);
  text-shadow: 0 0 10px var(--primary);
}

.neon-button {
  background: var(--primary);
  color: var(--background);
  border: none;
  padding: 12px 24px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.neon-button:hover {
  box-shadow: 0 0 20px var(--primary);
}
`,
  json: `{
  "name": "aura-pad-project",
  "version": "1.0.0",
  "description": "Real-time collaborative coding platform",
  "author": "Your Name",
  "features": [
    "Real-time sync",
    "Multi-user collaboration",
    "Syntax highlighting",
    "Stealth mode"
  ],
  "config": {
    "theme": "cyberpunk",
    "primaryColor": "#00ff41",
    "backgroundColor": "#0a0a0a"
  }
}
`,
  markdown: `# Aura-Pad Project

## Welcome to Collaborative Coding!

This is a **real-time collaborative code editor** with a cyberpunk aesthetic.

### Features

- Real-time code synchronization
- Multi-language support
- Live user presence
- Chat functionality
- Stealth Mode

### Getting Started

1. Create or join a room
2. Share the Room ID with collaborators
3. Start coding together!

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+S | Save |
| Ctrl+/ | Toggle Comment |
| Ctrl+D | Duplicate Line |

---

*Code, Chat, and Collaborate. It's All in Sync.*
`,
  c: `// C - Aura-Pad
// Run with the Play button (uses cloud compiler)

#include <stdio.h>

int main() {
    printf("Hello from Aura-Pad!\\n");
    
    // Example: Calculate sum
    int numbers[] = {1, 2, 3, 4, 5};
    int sum = 0;
    int length = sizeof(numbers) / sizeof(numbers[0]);
    
    for (int i = 0; i < length; i++) {
        sum += numbers[i];
    }
    
    printf("Sum of 1-5: %d\\n", sum);
    
    return 0;
}
`,
  ruby: `# Ruby - Aura-Pad
# Run with the Play button (uses cloud compiler)

def greet(name)
  "Hello, #{name}! Welcome to Aura-Pad"
end

# Example usage
puts greet("Developer")
puts "Ready to code collaboratively!"

# Try some calculations
numbers = [1, 2, 3, 4, 5]
sum = numbers.sum
puts "Sum of 1-5: #{sum}"

# Array methods
squares = numbers.map { |n| n ** 2 }
puts "Squares: #{squares}"
`,
  php: `<?php
// PHP - Aura-Pad
// Run with the Play button (uses cloud compiler)

function greet($name) {
    return "Hello, {$name}! Welcome to Aura-Pad";
}

// Example usage
echo greet("Developer") . "\\n";
echo "Ready to code collaboratively!\\n";

// Try some calculations
$numbers = [1, 2, 3, 4, 5];
$sum = array_sum($numbers);
echo "Sum of 1-5: {$sum}\\n";

// Array operations
$squares = array_map(fn($n) => $n ** 2, $numbers);
echo "Squares: " . implode(", ", $squares) . "\\n";
?>
`
};

function EditorScreen({
  roomId,
  username,
  users,
  code,
  language,
  isConnected,
  isStealth,
  files = [],
  activeFile = 'main.js',
  onCodeChange,
  onLanguageChange,
  onLeaveRoom,
  onToggleStealth,
  onCreateFile,
  onDeleteFile,
  onSwitchFile,
}) {
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'chat'
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const chatEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [isTyping, setIsTyping] = useState(false);
  
  // Output panel state
  const [showOutput, setShowOutput] = useState(false);
  const [output, setOutput] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const outputEndRef = useRef(null);
  const runCodeRef = useRef(null);

  // New file creation state
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileLang, setNewFileLang] = useState('javascript');

  // Handle editor mount
  const handleEditorMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    
    // Add Ctrl+Enter shortcut to run code
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      if (runCodeRef.current) {
        runCodeRef.current();
      }
    });
    
    editor.focus();
  };

  // Switch Monaco theme when stealth mode changes
  useEffect(() => {
    if (monacoRef.current) {
      const theme = isStealth ? 'stealth-dark' : 'aura-dark';
      monacoRef.current.editor.setTheme(theme);
    }
  }, [isStealth]);

  // Scroll output to bottom
  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [output]);

  // Handle language change - load template
  const handleLanguageChange = useCallback((newLanguage) => {
    const template = LANGUAGE_TEMPLATES[newLanguage] || `// ${newLanguage} file\n`;
    onLanguageChange(newLanguage);
    onCodeChange(template);
    setOutput([]);
    setShowOutput(false);
  }, [onLanguageChange, onCodeChange]);

  // Judge0 API for external compilation
  const runWithJudge0 = async (sourceCode, langId) => {
    const JUDGE0_API = 'https://judge0-ce.p.rapidapi.com';
    const API_KEY = ''; // Free tier - limited requests
    
    // Try public Judge0 instance first (no API key needed)
    const PUBLIC_JUDGE0 = 'https://ce.judge0.com';
    
    try {
      // Submit code
      const submitResponse = await fetch(`${PUBLIC_JUDGE0}/submissions?base64_encoded=false&wait=true`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: langId,
          stdin: '',
        }),
      });

      if (!submitResponse.ok) {
        throw new Error('Judge0 API request failed');
      }

      const result = await submitResponse.json();
      
      return {
        stdout: result.stdout || '',
        stderr: result.stderr || '',
        compile_output: result.compile_output || '',
        status: result.status?.description || 'Unknown',
        time: result.time,
        memory: result.memory,
      };
    } catch (error) {
      // Fallback: try alternative public instance
      try {
        const altResponse = await fetch('https://emkc.org/api/v2/piston/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: langId === 62 ? 'java' : langId === 54 ? 'cpp' : langId === 51 ? 'csharp' : 
                      langId === 60 ? 'go' : langId === 73 ? 'rust' : langId === 50 ? 'c' :
                      langId === 72 ? 'ruby' : langId === 68 ? 'php' : langId === 71 ? 'python' : 'javascript',
            version: '*',
            files: [{ content: sourceCode }],
          }),
        });
        
        if (altResponse.ok) {
          const altResult = await altResponse.json();
          return {
            stdout: altResult.run?.stdout || '',
            stderr: altResult.run?.stderr || '',
            compile_output: altResult.compile?.stderr || '',
            status: altResult.run?.code === 0 ? 'Accepted' : 'Error',
          };
        }
      } catch (e) {
        // Continue to throw original error
      }
      throw error;
    }
  };

  // Run code function
  const runCode = useCallback(async () => {
    const currentLang = LANGUAGES.find(l => l.value === language);
    if (!currentLang?.runnable) {
      setOutput([{ type: 'error', text: `${language} is not runnable.` }]);
      setShowOutput(true);
      return;
    }

    setIsRunning(true);
    setOutput([{ type: 'info', text: `Running ${currentLang.label}...` }]);
    setShowOutput(true);

    try {
      // Languages that need external compiler (Judge0/Piston)
      const externalLanguages = ['java', 'cpp', 'csharp', 'go', 'rust', 'c', 'ruby', 'php', 'python'];
      
      if (externalLanguages.includes(language)) {
        setOutput([{ type: 'info', text: `Compiling ${currentLang.label} with cloud compiler...` }]);
        
        const langId = JUDGE0_LANGUAGES[language];
        const result = await runWithJudge0(code, langId);
        
        const logs = [];
        
        if (result.compile_output) {
          logs.push({ type: 'warn', text: `Compilation Output:\n${result.compile_output}` });
        }
        
        if (result.stdout) {
          result.stdout.split('\n').filter(Boolean).forEach(line => {
            logs.push({ type: 'log', text: line });
          });
        }
        
        if (result.stderr) {
          result.stderr.split('\n').filter(Boolean).forEach(line => {
            logs.push({ type: 'error', text: line });
          });
        }
        
        if (logs.length === 0) {
          logs.push({ type: 'info', text: 'Code executed successfully (no output)' });
        }
        
        // Add execution info
        if (result.time || result.memory) {
          logs.push({ type: 'info', text: `⏱ Time: ${result.time || 'N/A'}s | Memory: ${result.memory || 'N/A'} KB` });
        }
        
        setOutput(logs);
      } else if (language === 'javascript' || language === 'typescript') {
        // Execute JavaScript in a sandboxed way
        const logs = [];
        const originalConsole = { ...console };
        
        // Override console methods to capture output
        const customConsole = {
          log: (...args) => logs.push({ type: 'log', text: args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') }),
          error: (...args) => logs.push({ type: 'error', text: args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') }),
          warn: (...args) => logs.push({ type: 'warn', text: args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') }),
          info: (...args) => logs.push({ type: 'info', text: args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') }),
        };

        // Create a function that will run the code with custom console
        const runnable = new Function('console', code);
        
        try {
          await runnable(customConsole);
          if (logs.length === 0) {
            logs.push({ type: 'info', text: 'Code executed successfully (no output)' });
          }
          setOutput(logs);
        } catch (err) {
          setOutput([...logs, { type: 'error', text: `Runtime Error: ${err.message}` }]);
        }
      } else if (language === 'html') {
        // Open HTML in a new window
        const newWindow = window.open('', '_blank', 'width=800,height=600');
        newWindow.document.write(code);
        newWindow.document.close();
        setOutput([{ type: 'success', text: 'HTML opened in new window!' }]);
      }
    } catch (err) {
      setOutput([{ type: 'error', text: `Error: ${err.message}` }]);
    } finally {
      setIsRunning(false);
    }
  }, [code, language]);

  // Update runCodeRef for keyboard shortcut
  useEffect(() => {
    runCodeRef.current = runCode;
  }, [runCode]);

  // Clear output
  const clearOutput = useCallback(() => {
    setOutput([]);
  }, []);

  // Handle code change from editor
  const handleEditorChange = useCallback((value) => {
    onCodeChange(value || '');
    
    // Typing indicator logic
    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing-start', { roomId, username });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('typing-stop', { roomId, username });
    }, 1000);
  }, [roomId, username, onCodeChange, isTyping]);

  // Copy room ID
  const handleCopyRoomId = useCallback(() => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [roomId]);

  // Send chat message
  const handleSendMessage = useCallback((e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    socket.emit('send-message', { roomId, message: newMessage.trim(), username });
    setNewMessage('');
  }, [roomId, username, newMessage]);

  // Listen for chat messages
  useEffect(() => {
    const onReceiveMessage = (message) => {
      setMessages(prev => [...prev, message]);
    };

    const onUserTyping = ({ username: typingUser, isTyping: typing }) => {
      setTypingUsers(prev => {
        const next = new Set(prev);
        if (typing) {
          next.add(typingUser);
        } else {
          next.delete(typingUser);
        }
        return next;
      });
    };

    socket.on('receive-message', onReceiveMessage);
    socket.on('user-typing', onUserTyping);

    return () => {
      socket.off('receive-message', onReceiveMessage);
      socket.off('user-typing', onUserTyping);
    };
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Monaco editor theme
  const editorTheme = isStealth ? 'stealth-dark' : 'aura-dark';

  // Define custom themes
  const handleEditorBeforeMount = (monaco) => {
    // Aura Dark theme (Cyberpunk neon)
    monaco.editor.defineTheme('aura-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6a9955' },
        { token: 'keyword', foreground: '00ff41' },
        { token: 'string', foreground: 'ce9178' },
        { token: 'number', foreground: 'b5cea8' },
        { token: 'type', foreground: '4ec9b0' },
        { token: 'function', foreground: '00ff41' },
        { token: 'variable', foreground: '9cdcfe' },
      ],
      colors: {
        'editor.background': '#0a0a0a',
        'editor.foreground': '#ffffff',
        'editor.lineHighlightBackground': '#1a1a1a',
        'editor.selectionBackground': '#00ff4140',
        'editorCursor.foreground': '#00ff41',
        'editorLineNumber.foreground': '#444444',
        'editorLineNumber.activeForeground': '#00ff41',
        'editor.selectionHighlightBackground': '#00ff4120',
        'editorIndentGuide.background': '#1a1a1a',
        'editorIndentGuide.activeBackground': '#00ff4130',
      },
    });

    // Stealth Dark theme (Pitch black minimal)
    monaco.editor.defineTheme('stealth-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '3a3a3a' },
        { token: 'keyword', foreground: '666666' },
        { token: 'string', foreground: '555555' },
        { token: 'number', foreground: '555555' },
        { token: 'type', foreground: '555555' },
        { token: 'function', foreground: '666666' },
        { token: 'variable', foreground: '555555' },
      ],
      colors: {
        'editor.background': '#000000',
        'editor.foreground': '#888888',
        'editor.lineHighlightBackground': '#0a0a0a',
        'editor.selectionBackground': '#222222',
        'editorCursor.foreground': '#444444',
        'editorLineNumber.foreground': '#222222',
        'editorLineNumber.activeForeground': '#444444',
        'editor.selectionHighlightBackground': '#1a1a1a',
        'editorIndentGuide.background': '#111111',
        'editorIndentGuide.activeBackground': '#222222',
        'minimap.background': '#000000',
      },
    });
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          {/* Logo - Compact Circuit */}
          <div className="flex items-center gap-1">
            <div className="w-6 h-6" style={{ filter: 'drop-shadow(0 0 4px #00ff41)' }}>
              <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="30" cy="30" r="6" fill="#00ff41" />
                <circle cx="30" cy="10" r="3" fill="#00ff41" />
                <circle cx="50" cy="20" r="3" fill="#00ff41" />
                <circle cx="50" cy="40" r="3" fill="#00ff41" />
                <circle cx="30" cy="50" r="3" fill="#00ff41" />
                <circle cx="10" cy="40" r="3" fill="#00ff41" />
                <circle cx="10" cy="20" r="3" fill="#00ff41" />
                <line x1="30" y1="24" x2="30" y2="13" stroke="#00ff41" strokeWidth="2" />
                <line x1="35" y1="26" x2="47" y2="21" stroke="#00ff41" strokeWidth="2" />
                <line x1="35" y1="34" x2="47" y2="39" stroke="#00ff41" strokeWidth="2" />
                <line x1="30" y1="36" x2="30" y2="47" stroke="#00ff41" strokeWidth="2" />
                <line x1="25" y1="34" x2="13" y2="39" stroke="#00ff41" strokeWidth="2" />
                <line x1="25" y1="26" x2="13" y2="21" stroke="#00ff41" strokeWidth="2" />
              </svg>
            </div>
            <span className="font-bold text-sm">
              <span className="text-white">Aura</span>
              <span className="text-green-500">Pad</span>
            </span>
          </div>

          {/* Room Info */}
          <div className="room-info">
            <span className="label">Room:</span>
            <span className="value">{roomId}</span>
            <button
              onClick={handleCopyRoomId}
              className="ml-2 text-gray-400 hover:text-green-500 transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {/* Connection Status */}
          <div className={`flex items-center gap-2 text-sm ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
            {isConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        <div className="header-right">
          {/* Language Selector */}
          <div className="relative">
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="language-select appearance-none pr-8"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.value} value={lang.value}>
                  {lang.label} {lang.runnable ? '▶' : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500 pointer-events-none" />
          </div>

          {/* Run Button */}
          <motion.button
            onClick={runCode}
            disabled={isRunning}
            className={`icon-button run-button ${isRunning ? 'running' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Run Code (Ctrl+Enter)"
          >
            {isRunning ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </motion.button>

          {/* Toggle Output Panel */}
          <motion.button
            onClick={() => setShowOutput(prev => !prev)}
            className={`icon-button ${showOutput ? 'active' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Toggle Output Panel"
          >
            <Terminal className="w-5 h-5" />
          </motion.button>

          {/* Stealth Mode Toggle - Custom Button */}
          <motion.button
            onClick={onToggleStealth}
            className={`stealth-button ${isStealth ? 'active' : ''}`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            title={isStealth ? 'Exit Stealth Mode' : 'Enter Stealth Mode'}
          >
            <div className="stealth-button-inner">
              {/* Hooded Figure Icon */}
              <svg className="stealth-icon" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Hood outline */}
                <path 
                  d="M20 4C12 4 6 12 6 20C6 24 8 28 12 30V36H28V30C32 28 34 24 34 20C34 12 28 4 20 4Z" 
                  stroke="currentColor" 
                  strokeWidth="1.5" 
                  fill="none"
                />
                {/* Face shadow area */}
                <path 
                  d="M14 16C14 16 16 14 20 14C24 14 26 16 26 16V24C26 26 24 28 20 28C16 28 14 26 14 24V16Z" 
                  fill="currentColor"
                  opacity="0.3"
                />
                {/* Inner hood detail */}
                <path 
                  d="M12 12C12 12 15 8 20 8C25 8 28 12 28 12" 
                  stroke="currentColor" 
                  strokeWidth="1"
                  fill="none"
                />
                {/* Eye glints */}
                <circle cx="16" cy="20" r="1" fill="currentColor" />
                <circle cx="24" cy="20" r="1" fill="currentColor" />
                {/* Glitch lines */}
                <line x1="8" y1="18" x2="11" y2="18" stroke="currentColor" strokeWidth="0.5" opacity="0.5"/>
                <line x1="29" y1="22" x2="32" y2="22" stroke="currentColor" strokeWidth="0.5" opacity="0.5"/>
              </svg>
              <span className="stealth-text">STEALTH MODE</span>
            </div>
            {/* Corner accents */}
            <div className="stealth-corner stealth-corner-tl"></div>
            <div className="stealth-corner stealth-corner-tr"></div>
            <div className="stealth-corner stealth-corner-bl"></div>
            <div className="stealth-corner stealth-corner-br"></div>
          </motion.button>

          {/* Toggle Sidebar */}
          <motion.button
            onClick={() => setShowSidebar(prev => !prev)}
            className={`icon-button ${showSidebar ? 'active' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {showSidebar ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </motion.button>

          {/* Leave Room */}
          <motion.button
            onClick={onLeaveRoom}
            className="icon-button hover:border-red-500 hover:text-red-500"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <LogOut className="w-5 h-5" />
          </motion.button>
        </div>
      </header>

      {/* File Tabs */}
      <div className="file-tabs-container">
        <div className="file-tabs">
          {files.map((file) => (
            <motion.div
              key={file.name}
              className={`file-tab ${activeFile === file.name ? 'active' : ''}`}
              onClick={() => onSwitchFile && onSwitchFile(file.name)}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <FileCode className="w-4 h-4" />
              <span className="file-tab-name">{file.name}</span>
              {files.length > 1 && (
                <button
                  className="file-tab-close"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFile && onDeleteFile(file.name);
                  }}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </motion.div>
          ))}
          <motion.button
            className="file-tab-add"
            onClick={() => setShowNewFileModal(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Create New File"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        </div>
        {/* Stealth Mode Indicator */}
        {isStealth && (
          <div className="stealth-indicator">
            <span>🔒 Stealth Mode Active - Changes are local only</span>
          </div>
        )}
      </div>

      {/* New File Modal */}
      <AnimatePresence>
        {showNewFileModal && (
          <motion.div
            className="file-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowNewFileModal(false)}
          >
            <motion.div
              className="file-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="file-modal-title">Create New File</h3>
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="Enter file name"
                className="file-modal-input"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newFileName.trim()) {
                    const langData = LANGUAGES.find(l => l.value === newFileLang);
                    let finalName = newFileName.trim();
                    if (langData && !finalName.includes('.')) {
                      finalName += langData.ext;
                    }
                    const template = LANGUAGE_TEMPLATES[newFileLang] || '';
                    onCreateFile && onCreateFile(finalName, newFileLang, template);
                    setShowNewFileModal(false);
                    setNewFileName('');
                  }
                }}
              />
              <select
                value={newFileLang}
                onChange={(e) => setNewFileLang(e.target.value)}
                className="file-modal-select"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.value} value={lang.value}>{lang.label} ({lang.ext})</option>
                ))}
              </select>
              <div className="file-modal-actions">
                <button
                  className="file-modal-cancel"
                  onClick={() => {
                    setShowNewFileModal(false);
                    setNewFileName('');
                  }}
                >
                  Cancel
                </button>
                <button
                  className="file-modal-create"
                  onClick={() => {
                    if (newFileName.trim()) {
                      const langData = LANGUAGES.find(l => l.value === newFileLang);
                      let finalName = newFileName.trim();
                      // Add extension if not present
                      if (langData && !finalName.includes('.')) {
                        finalName += langData.ext;
                      }
                      // Get template for the language
                      const template = LANGUAGE_TEMPLATES[newFileLang] || '';
                      onCreateFile && onCreateFile(finalName, newFileLang, template);
                      setShowNewFileModal(false);
                      setNewFileName('');
                    }
                  }}
                >
                  Create
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="editor-container">
        {/* Editor */}
        <div className="editor-main">
          <div className="editor-wrapper">
            <div className="editor-inner">
              <Editor
                height="100%"
                width="100%"
                language={language}
                value={code}
                onChange={handleEditorChange}
                onMount={handleEditorMount}
                beforeMount={handleEditorBeforeMount}
                theme={editorTheme}
                loading={
                  <div className="editor-loading">
                    <div className="flex flex-col items-center gap-4">
                      <div className="spinner" style={{ width: '40px', height: '40px' }} />
                      <span className="editor-loading-text">Initializing Neural Link...</span>
                    </div>
                  </div>
                }
                options={{
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', monospace",
                  minimap: { enabled: true },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 16, bottom: 16 },
                  lineNumbers: 'on',
                  renderLineHighlight: 'all',
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  smoothScrolling: true,
                  tabSize: 2,
                  wordWrap: 'on',
                }}
              />
            </div>

            {/* Output Panel */}
            <AnimatePresence>
              {showOutput && (
                <motion.div
                  className="output-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 200, opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="output-header">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium">Output</span>
                      {isRunning && <span className="text-xs text-yellow-500 animate-pulse">Running...</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={clearOutput}
                        className="text-gray-400 hover:text-white transition-colors"
                        title="Clear Output"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setShowOutput(false)}
                        className="text-gray-400 hover:text-white transition-colors"
                        title="Close Output"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="output-content">
                    {output.length === 0 ? (
                      <div className="output-empty">
                        Click the <Play className="w-4 h-4 inline mx-1" /> button to run your code
                      </div>
                    ) : (
                      output.map((line, index) => (
                        <div key={index} className={`output-line output-${line.type}`}>
                          <span className="output-prefix">
                            {line.type === 'error' ? '✖' : line.type === 'warn' ? '⚠' : line.type === 'success' ? '✓' : '›'}
                          </span>
                          <span className="output-text">{line.text}</span>
                        </div>
                      ))
                    )}
                    <div ref={outputEndRef} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar */}
        <AnimatePresence mode="wait">
          {showSidebar && (
            <motion.aside
              key="sidebar"
              className="editor-sidebar"
              initial={{ x: 280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 280, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {/* Sidebar Tabs */}
              <div className="flex border-b border-green-500/20">
                <button
                  onClick={() => setActiveTab('users')}
                  className={`flex-1 p-4 flex items-center justify-center gap-2 text-sm transition-colors ${
                    activeTab === 'users' 
                      ? 'text-green-500 border-b-2 border-green-500' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Users ({users.length})
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 p-4 flex items-center justify-center gap-2 text-sm transition-colors ${
                    activeTab === 'chat' 
                      ? 'text-green-500 border-b-2 border-green-500' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  Chat
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === 'users' ? (
                <div className="flex-1 p-4 overflow-y-auto">
                  <div className="space-y-3">
                    {users.map((user, index) => (
                      <motion.div
                        key={user}
                        className="user-badge"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className={`status-dot ${typingUsers.has(user) ? 'typing' : ''}`} />
                        <span className="flex-1 text-sm">{user}</span>
                        {user === username && (
                          <span className="text-xs text-green-500">(You)</span>
                        )}
                        {typingUsers.has(user) && !isStealth && (
                          <span className="text-xs text-gray-400 animate-pulse">typing...</span>
                        )}
                      </motion.div>
                    ))}
                  </div>

                  {users.length === 1 && (
                    <div className="mt-6 p-4 border border-dashed border-green-500/30 rounded-lg text-center">
                      <p className="text-sm text-gray-400">
                        Share the room ID with others to start collaborating!
                      </p>
                      <button
                        onClick={handleCopyRoomId}
                        className="mt-3 text-green-500 text-sm hover:underline"
                      >
                        Copy Room ID
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="chat-container">
                  <div className="chat-messages">
                    {messages.length === 0 ? (
                      <div className="text-center text-gray-500 text-sm py-8">
                        No messages yet. Start the conversation!
                      </div>
                    ) : (
                      messages.map((msg) => (
                        <div key={msg.id} className="chat-message">
                          <div className="username">{msg.username}</div>
                          <div className="text">{msg.message}</div>
                          <div className="time">
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="chat-input-container">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="neon-input flex-1 text-sm py-2"
                        maxLength={500}
                      />
                      <motion.button
                        type="submit"
                        className="icon-button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={!newMessage.trim()}
                      >
                        <Send className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </form>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default EditorScreen;
