
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors()); // allow cross-origin (dev only)

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // React dev server
    methods: ["GET", "POST"]
  }
});

// simple REST endpoint for health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

io.on('connection', (socket) => {
  console.log('a user connected', socket.id);

  // when this socket sends a chat message
  socket.on('chat:message', (payload) => {
    // payload: { name: 'User', message: 'hello' }
    // broadcast to everyone including sender:
    io.emit('chat:message', { ...payload, id: Date.now() });
  });

  socket.on('disconnect', (reason) => {
    console.log('user disconnected', socket.id, reason);
  });
});

const PORT = 5000;
server.listen(PORT, () => console.log(`Socket.IO server running on http://localhost:${PORT}`));
