// WebSocket Worker for Emergency Mesh SOS
// This runs the signaling server directly in the browser

class BrowserSignalingServer {
  constructor() {
    this.clients = new Map();
    this.rooms = new Map();
    this.port = 3001;
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) return;
    
    // Simulate WebSocket server using BroadcastChannel
    this.channel = new BroadcastChannel('emergency-mesh-signaling');
    this.channel.onmessage = (event) => {
      this.handleMessage(event.data);
    };
    
    this.isRunning = true;
    console.log('Browser signaling server started on port 3001');
    
    // Notify main thread that server is ready
    self.postMessage({ type: 'server-ready', port: this.port });
  }

  handleMessage(data) {
    const { type, from, to, message } = data;
    
    switch (type) {
      case 'peer-join':
        this.handlePeerJoin(from, message);
        break;
      case 'peer-leave':
        this.handlePeerLeave(from, message);
        break;
      case 'offer':
      case 'answer':
      case 'candidate':
        this.handleWebRTCMessage(data);
        break;
      case 'peers':
        this.handleRequestPeers(from);
        break;
    }
  }

  handlePeerJoin(clientId, data) {
    const { roomId } = data;
    
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId).add(clientId);
    
    // Notify other clients in room
    this.broadcastToRoom(roomId, {
      type: 'peer-join',
      from: clientId,
      data: { roomId }
    }, clientId);
    
    // Send list of peers in room
    const roomPeers = Array.from(this.rooms.get(roomId))
      .filter(id => id !== clientId)
      .map(id => ({ id, name: `Peer_${id}` }));
    
    this.sendToClient(clientId, {
      type: 'peers',
      from: 'server',
      data: { peers: roomPeers }
    });
  }

  handlePeerLeave(clientId, data) {
    const { roomId } = data;
    
    if (this.rooms.has(roomId)) {
      this.rooms.get(roomId).delete(clientId);
      if (this.rooms.get(roomId).size === 0) {
        this.rooms.delete(roomId);
      }
    }
    
    // Notify other clients in room
    this.broadcastToRoom(roomId, {
      type: 'peer-leave',
      from: clientId,
      data: { roomId }
    }, clientId);
  }

  handleWebRTCMessage(message) {
    const { to, type, data } = message;
    
    if (to) {
      this.sendToClient(to, message);
    }
  }

  handleRequestPeers(clientId) {
    // Find which room the client is in
    for (const [roomId, room] of this.rooms) {
      if (room.has(clientId)) {
        const roomPeers = Array.from(room)
          .filter(id => id !== clientId)
          .map(id => ({ id, name: `Peer_${id}` }));
        
        this.sendToClient(clientId, {
          type: 'peers',
          from: 'server',
          data: { peers: roomPeers }
        });
        break;
      }
    }
  }

  sendToClient(clientId, message) {
    this.channel.postMessage({
      type: 'message',
      to: clientId,
      message: message
    });
  }

  broadcastToRoom(roomId, message, excludeClientId = null) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.forEach(clientId => {
        if (clientId !== excludeClientId) {
          this.sendToClient(clientId, message);
        }
      });
    }
  }
}

// Start the server when worker loads
const server = new BrowserSignalingServer();
server.start();

// Handle messages from main thread
self.onmessage = (event) => {
  const { type, data } = event.data;
  
  if (type === 'start-server') {
    server.start();
  }
};





