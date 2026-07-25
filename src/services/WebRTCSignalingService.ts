export interface SignalingMessage {
  type: 'offer' | 'answer' | 'candidate' | 'peer-join' | 'peer-leave' | 'peers';
  from: string;
  to?: string;
  data?: any;
}

export class WebRTCSignalingService {
  private ws: WebSocket | null = null;
  private eventListeners: Map<string, Function[]> = new Map();
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private worker: Worker | null = null;
  private channel: BroadcastChannel | null = null;

  constructor(private signalingUrl: string = 'ws://localhost:3001/ws') {
    // Try WebSocket first, fallback to browser-based signaling
    this.initializeSignaling();
  }

  private emit(event: string, data?: any) {
    const listeners = this.eventListeners.get(event) || [];
    listeners.forEach(listener => listener(data));
  }

  private async initializeSignaling() {
    try {
      // Try WebSocket first
      await this.connect();
    } catch (error) {
      console.log('WebSocket failed, using browser-based signaling');
      this.initializeBrowserSignaling();
    }
  }

  private initializeBrowserSignaling() {
    try {
      // Use localStorage events for cross-window communication
      this.setupLocalStorageSignaling();
      
      this.isConnected = true;
      this.emit('connected');
      console.log('Browser-based signaling initialized');
    } catch (error) {
      console.error('Failed to initialize browser signaling:', error);
      this.emit('error', error);
    }
  }

  private setupLocalStorageSignaling() {
    // Listen for localStorage changes (cross-window communication)
    window.addEventListener('storage', (event) => {
      if (event.key === 'emergency-mesh-signaling') {
        try {
          const data = JSON.parse(event.newValue || '{}');
          this.handleMessage(data);
        } catch (error) {
          console.error('Failed to parse signaling message:', error);
        }
      }
    });

    // Also listen for messages from same window
    window.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'emergency-mesh-signaling') {
        this.handleMessage(event.data.message);
      }
    });
  }

  on(event: string, listener: Function) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(listener);
  }

  off(event: string, listener: Function) {
    const listeners = this.eventListeners.get(event) || [];
    const index = listeners.indexOf(listener);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  async connect(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.signalingUrl);

        this.ws.onopen = () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.emit('connected');
          resolve(true);
        };

        this.ws.onmessage = (event) => {
          try {
            const message: SignalingMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Failed to parse signaling message:', error);
          }
        };

        this.ws.onclose = () => {
          this.isConnected = false;
          this.emit('disconnected');
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.emit('error', error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      this.emit('reconnect-failed');
    }
  }

  private handleMessage(message: SignalingMessage) {
    switch (message.type) {
      case 'offer':
        this.emit('offer', message);
        break;
      case 'answer':
        this.emit('answer', message);
        break;
      case 'candidate':
        this.emit('candidate', message);
        break;
      case 'peer-join':
        this.emit('peer-join', message);
        break;
      case 'peer-leave':
        this.emit('peer-leave', message);
        break;
      case 'peers':
        this.emit('peers', message);
        break;
      default:
        console.warn('Unknown signaling message type:', message.type);
    }
  }

  sendOffer(to: string, offer: RTCSessionDescriptionInit) {
    this.sendMessage({
      type: 'offer',
      from: 'self',
      to,
      data: offer
    });
  }

  sendAnswer(to: string, answer: RTCSessionDescriptionInit) {
    this.sendMessage({
      type: 'answer',
      from: 'self',
      to,
      data: answer
    });
  }

  sendCandidate(to: string, candidate: RTCIceCandidateInit) {
    this.sendMessage({
      type: 'candidate',
      from: 'self',
      to,
      data: candidate
    });
  }

  joinRoom(roomId: string) {
    this.sendMessage({
      type: 'peer-join',
      from: 'self',
      data: { roomId }
    });
  }

  leaveRoom(roomId: string) {
    this.sendMessage({
      type: 'peer-leave',
      from: 'self',
      data: { roomId }
    });
  }

  requestPeers() {
    this.sendMessage({
      type: 'peers',
      from: 'self'
    });
  }

  private sendMessage(message: SignalingMessage) {
    if (this.ws && this.isConnected) {
      this.ws.send(JSON.stringify(message));
    } else if (this.isConnected) {
      // Use localStorage for cross-window communication
      const messageData = {
        ...message,
        timestamp: Date.now(),
        from: 'self'
      };
      
      // Store in localStorage to trigger storage event in other windows
      localStorage.setItem('emergency-mesh-signaling', JSON.stringify(messageData));
      
      // Also send to same window
      window.postMessage({
        type: 'emergency-mesh-signaling',
        message: messageData
      }, '*');
    } else {
      console.warn('Cannot send message: No connection available');
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  isSignalingConnected(): boolean {
    return this.isConnected;
  }
}
