import { WebRTCSignalingService } from './WebRTCSignalingService';

export interface SOSMessage {
  id: string;
  userId: string;
  timestamp: number;
  location: {
    lat: number;
    lng: number;
  };
  status: 'SOS';
  relayPath: string[];
  hops: number;
}

export interface Peer {
  id: string;
  name: string;
  connection: 'bluetooth' | 'webrtc';
  status: 'connected' | 'disconnected';
  lastSeen: number;
}

export interface RelayStep {
  from: string;
  to: string;
  timestamp: number;
  messageId: string;
}

export class EmergencyMeshService {
  private peers: Map<string, Peer> = new Map();
  private sosMessages: SOSMessage[] = [];
  private relaySteps: RelayStep[] = [];
  private messageIds: Set<string> = new Set();
  private eventListeners: Map<string, Function[]> = new Map();
  private isEnabled = false;
  private userId: string;
  private bluetoothDevice: BluetoothDevice | null = null;
  private webrtcConnections: Map<string, RTCPeerConnection> = new Map();
  private dataChannels: Map<string, RTCDataChannel> = new Map();
  private signalingService: WebRTCSignalingService;
  private roomId: string;
  private discoveryStarted: boolean = false;

  constructor() {
    this.userId = this.generateUserId();
    this.roomId = 'sos-mesh-room';
    this.signalingService = new WebRTCSignalingService();
    this.setupSignalingListeners();
  }

  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private setupSignalingListeners() {
    this.signalingService.on('connected', () => {
      this.signalingService.joinRoom(this.roomId);
      this.signalingService.requestPeers();
      this.startPeerDiscovery();
    });

    this.signalingService.on('peer-join', (message) => {
      if (message.data?.roomId === this.roomId && message.from !== 'self') {
        this.connectToPeer(message.from);
      }
    });

    this.signalingService.on('offer', async (message) => {
      if (message.from !== 'self') {
        await this.handleOffer(message.from, message.data);
      }
    });

    this.signalingService.on('answer', async (message) => {
      if (message.from !== 'self') {
        await this.handleAnswer(message.from, message.data);
      }
    });

    this.signalingService.on('candidate', async (message) => {
      if (message.from !== 'self') {
        await this.handleCandidate(message.from, message.data);
      }
    });
  }

  private startPeerDiscovery() {
    // Only start discovery once
    if (this.discoveryStarted) {
      return;
    }
    this.discoveryStarted = true;

    // Send periodic heartbeat to discover other windows
    setInterval(() => {
      this.signalingService.sendMessage({
        type: 'peer-join',
        from: 'self',
        data: { roomId: this.roomId, userId: this.userId }
      });
    }, 2000);

    // Listen for heartbeat from other windows
    this.signalingService.on('peer-join', (message) => {
      if (message.data?.roomId === this.roomId && message.from !== 'self') {
        const peerId = message.data.userId || message.from;
        if (!this.peers.has(peerId)) {
          this.addPeer(peerId, `Peer_${peerId}`, 'webrtc');
        }
      }
    });

    // Add demo peers after a short delay for demonstration
    setTimeout(() => {
      if (this.peers.size === 0) {
        this.addDemoPeers();
      }
    }, 3000);
  }

  private addDemoPeers() {
    // Only add demo peers if none exist
    if (this.peers.size > 0) {
      console.log('Demo peers already exist, skipping...');
      return;
    }

    // Add some demo peers for demonstration
    const demoPeers = [
      { id: 'demo-peer-1', name: 'Demo Peer 1' },
      { id: 'demo-peer-2', name: 'Demo Peer 2' },
      { id: 'demo-peer-3', name: 'Demo Peer 3' }
    ];

    demoPeers.forEach(peer => {
      this.addPeer(peer.id, peer.name, 'webrtc');
    });

    console.log('Added demo peers for demonstration');
  }

  private emit(event: string, data?: any) {
    const listeners = this.eventListeners.get(event) || [];
    listeners.forEach(listener => listener(data));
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

  async enable(): Promise<boolean> {
    if (this.isEnabled) return true;

    try {
      // Initialize WebRTC first (this is the primary connection method)
      const webrtcSupported = await this.initializeWebRTC();
      
      // Try Bluetooth as secondary (optional)
      const bluetoothSupported = await this.initializeBluetooth();

      if (!webrtcSupported) {
        throw new Error('WebRTC is not supported in this browser. Please use a modern browser like Chrome, Firefox, or Safari.');
      }

      // The signaling service will auto-connect using browser-based signaling
      // No need to wait for external server

      this.isEnabled = true;
      this.emit('status', { enabled: true, bluetooth: bluetoothSupported, webrtc: webrtcSupported });
      return true;
    } catch (error) {
      console.error('Failed to enable Emergency Mesh:', error);
      this.emit('error', error);
      return false;
    }
  }

  async disable(): Promise<void> {
    this.isEnabled = false;
    
    // Disconnect from signaling server
    this.signalingService.leaveRoom(this.roomId);
    this.signalingService.disconnect();
    
    // Disconnect all peers
    for (const [peerId, peer] of this.peers) {
      await this.disconnectPeer(peerId);
    }
    
    this.peers.clear();
    this.webrtcConnections.clear();
    this.dataChannels.clear();
    
    this.emit('status', { enabled: false });
  }

  private async initializeBluetooth(): Promise<boolean> {
    if (!navigator.bluetooth) {
      console.log('Web Bluetooth not supported in this browser');
      return false;
    }

    try {
      // Request Bluetooth access - this will show a permission dialog
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'SOS' }],
        optionalServices: ['0000180f-0000-1000-8000-00805f9b34fb'] // Battery service as example
      });

      this.bluetoothDevice = device;
      this.emit('bluetooth-ready');
      console.log('Bluetooth access granted');
      return true;
    } catch (error) {
      console.log('Bluetooth access denied or not available:', error);
      // Don't throw error - Bluetooth is optional
      return false;
    }
  }

  private async initializeWebRTC(): Promise<boolean> {
    if (!window.RTCPeerConnection) {
      console.log('WebRTC not supported in this browser');
      return false;
    }

    // Test WebRTC by creating a test connection
    try {
      const testConnection = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });
      
      // Close the test connection immediately
      testConnection.close();
      console.log('WebRTC is supported and working');
      return true;
    } catch (error) {
      console.error('WebRTC test failed:', error);
      return false;
    }
  }

  async sendSOS(): Promise<SOSMessage | null> {
    if (!this.isEnabled) {
      throw new Error('Emergency Mesh is not enabled');
    }

    try {
      // Get user location
      const position = await this.getCurrentPosition();
      
      // Create SOS message
      const sosMessage: SOSMessage = {
        id: this.generateMessageId(),
        userId: this.userId,
        timestamp: Date.now(),
        location: {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        },
        status: 'SOS',
        relayPath: [this.userId],
        hops: 0
      };

      // Add to local log
      this.sosMessages.push(sosMessage);
      this.messageIds.add(sosMessage.id);

      // Broadcast to all peers
      await this.broadcastMessage(sosMessage);

      this.emit('sos-sent', sosMessage);
      return sosMessage;
    } catch (error) {
      console.error('Failed to send SOS:', error);
      this.emit('error', error);
      return null;
    }
  }

  private getCurrentPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async broadcastMessage(message: SOSMessage): Promise<void> {
    const messageStr = JSON.stringify(message);
    
    // Broadcast via WebRTC data channels
    for (const [peerId, dataChannel] of this.dataChannels) {
      if (dataChannel.readyState === 'open') {
        try {
          dataChannel.send(messageStr);
          this.addRelayStep(message.id, this.userId, peerId);
        } catch (error) {
          console.error(`Failed to send to peer ${peerId}:`, error);
        }
      }
    }
  }

  private addRelayStep(messageId: string, from: string, to: string) {
    const step: RelayStep = {
      from,
      to,
      timestamp: Date.now(),
      messageId
    };
    
    this.relaySteps.push(step);
    this.emit('relay-step', step);
  }

  async connectPeer(peerId: string, connectionType: 'bluetooth' | 'webrtc'): Promise<boolean> {
    try {
      if (connectionType === 'webrtc') {
        return await this.connectWebRTCPeer(peerId);
      } else if (connectionType === 'bluetooth') {
        return await this.connectBluetoothPeer(peerId);
      }
      return false;
    } catch (error) {
      console.error(`Failed to connect to peer ${peerId}:`, error);
      return false;
    }
  }

  private async connectWebRTCPeer(peerId: string): Promise<boolean> {
    const connection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    const dataChannel = connection.createDataChannel('sos-mesh', {
      ordered: true
    });

    dataChannel.onopen = () => {
      this.dataChannels.set(peerId, dataChannel);
      this.addPeer(peerId, `Peer_${peerId}`, 'webrtc');
      this.emit('peer-connected', { id: peerId, type: 'webrtc' });
    };

    dataChannel.onmessage = (event) => {
      this.handleReceivedMessage(event.data);
    };

    connection.onicecandidate = (event) => {
      if (event.candidate) {
        this.signalingService.sendCandidate(peerId, event.candidate);
      }
    };

    this.webrtcConnections.set(peerId, connection);
    return true;
  }

  private async connectToPeer(peerId: string): Promise<void> {
    if (this.webrtcConnections.has(peerId)) {
      return; // Already connected
    }

    const connection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    connection.ondatachannel = (event) => {
      const dataChannel = event.channel;
      dataChannel.onopen = () => {
        this.dataChannels.set(peerId, dataChannel);
        this.addPeer(peerId, `Peer_${peerId}`, 'webrtc');
        this.emit('peer-connected', { id: peerId, type: 'webrtc' });
      };
      dataChannel.onmessage = (event) => {
        this.handleReceivedMessage(event.data);
      };
    };

    connection.onicecandidate = (event) => {
      if (event.candidate) {
        this.signalingService.sendCandidate(peerId, event.candidate);
      }
    };

    this.webrtcConnections.set(peerId, connection);

    // Create offer
    const offer = await connection.createOffer();
    await connection.setLocalDescription(offer);
    this.signalingService.sendOffer(peerId, offer);
  }

  private async handleOffer(peerId: string, offer: RTCSessionDescriptionInit): Promise<void> {
    let connection = this.webrtcConnections.get(peerId);
    
    if (!connection) {
      connection = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      connection.ondatachannel = (event) => {
        const dataChannel = event.channel;
        dataChannel.onopen = () => {
          this.dataChannels.set(peerId, dataChannel);
          this.addPeer(peerId, `Peer_${peerId}`, 'webrtc');
          this.emit('peer-connected', { id: peerId, type: 'webrtc' });
        };
        dataChannel.onmessage = (event) => {
          this.handleReceivedMessage(event.data);
        };
      };

      connection.onicecandidate = (event) => {
        if (event.candidate) {
          this.signalingService.sendCandidate(peerId, event.candidate);
        }
      };

      this.webrtcConnections.set(peerId, connection);
    }

    await connection.setRemoteDescription(offer);
    const answer = await connection.createAnswer();
    await connection.setLocalDescription(answer);
    this.signalingService.sendAnswer(peerId, answer);
  }

  private async handleAnswer(peerId: string, answer: RTCSessionDescriptionInit): Promise<void> {
    const connection = this.webrtcConnections.get(peerId);
    if (connection) {
      await connection.setRemoteDescription(answer);
    }
  }

  private async handleCandidate(peerId: string, candidate: RTCIceCandidateInit): Promise<void> {
    const connection = this.webrtcConnections.get(peerId);
    if (connection) {
      await connection.addIceCandidate(candidate);
    }
  }

  private async connectBluetoothPeer(peerId: string): Promise<boolean> {
    // Bluetooth connection logic would go here
    // For now, we'll simulate a connection
    this.addPeer(peerId, `Bluetooth_${peerId}`, 'bluetooth');
    this.emit('peer-connected', { id: peerId, type: 'bluetooth' });
    return true;
  }

  private addPeer(id: string, name: string, connection: 'bluetooth' | 'webrtc') {
    const peer: Peer = {
      id,
      name,
      connection,
      status: 'connected',
      lastSeen: Date.now()
    };
    
    this.peers.set(id, peer);
    this.emit('peers-updated', Array.from(this.peers.values()));
  }

  private async disconnectPeer(peerId: string): Promise<void> {
    const peer = this.peers.get(peerId);
    if (!peer) return;

    if (peer.connection === 'webrtc') {
      const connection = this.webrtcConnections.get(peerId);
      if (connection) {
        connection.close();
        this.webrtcConnections.delete(peerId);
      }
    }

    this.dataChannels.delete(peerId);
    this.peers.delete(peerId);
    this.emit('peers-updated', Array.from(this.peers.values()));
  }

  private handleReceivedMessage(messageStr: string): void {
    try {
      const message: SOSMessage = JSON.parse(messageStr);
      
      // Check for duplicates
      if (this.messageIds.has(message.id)) {
        return;
      }

      // Add to local log
      this.sosMessages.push(message);
      this.messageIds.add(message.id);

      // Update relay path
      message.relayPath.push(this.userId);
      message.hops++;

      // Re-broadcast to other peers (mesh relay)
      this.broadcastMessage(message);

      this.emit('sos-received', message);
    } catch (error) {
      console.error('Failed to handle received message:', error);
    }
  }

  getPeers(): Peer[] {
    return Array.from(this.peers.values());
  }

  getSOSMessages(): SOSMessage[] {
    return [...this.sosMessages];
  }

  getRelaySteps(): RelayStep[] {
    return [...this.relaySteps];
  }

  isMeshEnabled(): boolean {
    return this.isEnabled;
  }
}
