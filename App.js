// src/App.js
import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

function App() {
  const [socket, setSocket] = useState(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    setSocket(s);

    s.on('connect', () => {
      console.log('connected to server', s.id);
    });

    s.on('chat:message', (msg) => {
      setChat(prev => [...prev, msg]);
    });

    return () => {
      s.disconnect();
    };
  }, []);

  useEffect(() => {
    // auto-scroll
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  const sendMessage = (e) => {
    e?.preventDefault();
    if (!message.trim() || !name.trim()) return;
    const payload = { name: name.trim(), message: message.trim() };
    socket.emit('chat:message', payload);
    setMessage('');
  };

  return (
    <div style={{ maxWidth: 700, margin: '2rem auto', fontFamily: 'Arial, sans-serif' }}>
      <h2>Socket.io Chat (Dev)</h2>

      <div style={{ marginBottom: 12 }}>
        <input
          placeholder="Your name"
          value={name}
          onChange={e => setName(e.target.value)}
          style={{ padding: 8, width: 200, marginRight: 8 }}
        />
      </div>

      <div style={{
        border: '1px solid #ddd',
        minHeight: 300,
        padding: 12,
        overflowY: 'auto',
        background: '#fafafa'
      }}>
        {chat.length === 0 && <div style={{ color: '#888' }}>No messages yet</div>}
        {chat.map((m, i) => (
          <div key={m.id ?? i} style={{ marginBottom: 8 }}>
            <strong>{m.name}</strong>: {m.message}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} style={{ marginTop: 12, display: 'flex', gap: 8 }}>
        <input
          placeholder="Type a message..."
          value={message}
          onChange={e => setMessage(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <button type="submit" style={{ padding: '8px 12px' }}>Send</button>
      </form>
    </div>
  );
}

export default App;
