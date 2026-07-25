const WebSocket = require('ws');
const http = require('http');

// Create HTTP server
const server = http.createServer();

// Create WebSocket server
const wss = new WebSocket.Server({ server });

// Store connected clients and rooms
const clients = new Map();
const rooms = new Map();

wss.on('connection', (ws) => {
  console.log('New client connected');
  
  // Generate unique client ID
  const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  clients.set(clientId, ws);
  
  // Store client info
  ws.clientId = clientId;
  ws.roomId = null;
  
  // Send client ID
  ws.send(JSON.stringify({
    type: 'client-id',
    clientId: clientId
  }));

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      handleMessage(ws, data);
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  });

  ws.on('close', () => {
    console.log(`Client ${clientId} disconnected`);
    
    // Remove from room if in one
    if (ws.roomId) {
      const room = rooms.get(ws.roomId);
      if (room) {
        room.delete(clientId);
        if (room.size === 0) {
          rooms.delete(ws.roomId);
        } else {
          // Notify other clients in room
          broadcastToRoom(ws.roomId, {
            type: 'peer-leave',
            from: clientId,
            data: { roomId: ws.roomId }
          }, clientId);
        }
      }
    }
    
    clients.delete(clientId);
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error for client ${clientId}:`, error);
  });
});

function handleMessage(ws, message) {
  const { type, from, to, data } = message;
  
  switch (type) {
    case 'peer-join':
      handlePeerJoin(ws, data);
      break;
    case 'peer-leave':
      handlePeerLeave(ws, data);
      break;
    case 'offer':
    case 'answer':
    case 'candidate':
      handleWebRTCMessage(ws, message);
      break;
    case 'peers':
      handleRequestPeers(ws);
      break;
    default:
      console.log('Unknown message type:', type);
  }
}

function handlePeerJoin(ws, data) {
  const { roomId } = data;
  const clientId = ws.clientId;
  
  // Leave previous room if any
  if (ws.roomId) {
    const oldRoom = rooms.get(ws.roomId);
    if (oldRoom) {
      oldRoom.delete(clientId);
      if (oldRoom.size === 0) {
        rooms.delete(ws.roomId);
      }
    }
  }
  
  // Join new room
  ws.roomId = roomId;
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId).add(clientId);
  
  console.log(`Client ${clientId} joined room ${roomId}`);
  
  // Notify other clients in room
  broadcastToRoom(roomId, {
    type: 'peer-join',
    from: clientId,
    data: { roomId }
  }, clientId);
  
  // Send list of peers in room
  const roomPeers = Array.from(rooms.get(roomId))
    .filter(id => id !== clientId)
    .map(id => ({ id, name: `Peer_${id}` }));
  
  ws.send(JSON.stringify({
    type: 'peers',
    from: 'server',
    data: { peers: roomPeers }
  }));
}

function handlePeerLeave(ws, data) {
  const { roomId } = data;
  const clientId = ws.clientId;
  
  if (ws.roomId === roomId) {
    const room = rooms.get(roomId);
    if (room) {
      room.delete(clientId);
      if (room.size === 0) {
        rooms.delete(roomId);
      }
    }
    ws.roomId = null;
    
    // Notify other clients in room
    broadcastToRoom(roomId, {
      type: 'peer-leave',
      from: clientId,
      data: { roomId }
    }, clientId);
  }
}

function handleWebRTCMessage(ws, message) {
  const { to, type, data } = message;
  
  if (to && clients.has(to)) {
    const targetClient = clients.get(to);
    targetClient.send(JSON.stringify(message));
  } else {
    console.log(`Target client ${to} not found for ${type}`);
  }
}

function handleRequestPeers(ws) {
  const clientId = ws.clientId;
  const roomId = ws.roomId;
  
  if (roomId && rooms.has(roomId)) {
    const roomPeers = Array.from(rooms.get(roomId))
      .filter(id => id !== clientId)
      .map(id => ({ id, name: `Peer_${id}` }));
    
    ws.send(JSON.stringify({
      type: 'peers',
      from: 'server',
      data: { peers: roomPeers }
    }));
  }
}

function broadcastToRoom(roomId, message, excludeClientId = null) {
  const room = rooms.get(roomId);
  if (room) {
    room.forEach(clientId => {
      if (clientId !== excludeClientId && clients.has(clientId)) {
        const client = clients.get(clientId);
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(message));
        }
      }
    });
  }
}

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Signaling server running on port ${PORT}`);
  console.log(`WebSocket endpoint: ws://localhost:${PORT}/ws`);
});





