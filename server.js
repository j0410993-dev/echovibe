const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const MAX_USERS = 15;
let activeSessions = new Map(); // Track socket.id -> username
let userDatabase = new Map();   // Persistent during runtime: username -> password

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {

    // --- AUTHENTICATION HANDLERS ---
    
    // Register account
    socket.on('register', (data) => {
        const username = data.username.trim();
        const password = data.password.trim();

        if (!username || !password) {
            return socket.emit('auth-error', 'Name and password cannot be blank.');
        }
        if (userDatabase.has(username)) {
            return socket.emit('auth-error', 'This name is already taken.');
        }

        userDatabase.set(username, password);
        socket.emit('auth-success', { message: 'Account created! Logging you in...', username });
    });

    // Log In
    socket.on('login', (data) => {
        const username = data.username.trim();
        const password = data.password.trim();

        if (activeSessions.size >= MAX_USERS) {
            return socket.emit('auth-error', 'EchoVibe is full right now (15/15 users online).');
        }
        if (!userDatabase.has(username) || userDatabase.get(username) !== password) {
            return socket.emit('auth-error', 'Invalid username or password.');
        }
        
        // Prevent double login with the same name
        if (Array.from(activeSessions.values()).includes(username)) {
            return socket.emit('auth-error', 'This account is already logged in elsewhere.');
        }

        // Initialize active chat session
        activeSessions.set(socket.id, username);
        socket.emit('auth-success', { message: 'Successfully authenticated!', username });
        
        // Notify others
        io.emit('user-count', activeSessions.size);
        socket.broadcast.emit('system-message', `${username} joined the vibe.`);
    });

    // --- CHAT HANDLERS ---

    socket.on('chat-message', (msgContent) => {
        const username = activeSessions.get(socket.id);
        if (!username) return; // Drop messages from unauthenticated sockets

        socket.broadcast.emit('chat-message', { user: username, msg: msgContent });
    });

    socket.on('disconnect', () => {
        const username = activeSessions.get(socket.id);
        if (username) {
            activeSessions.delete(socket.id);
            io.emit('user-count', activeSessions.size);
            io.emit('system-message', `${username} left the room.`);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`EchoVibe running on port ${PORT}`));
