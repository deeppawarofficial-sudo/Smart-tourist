# Emergency Mesh SOS System

A fully functional peer-to-peer emergency communication system that works offline using WebRTC and Web Bluetooth APIs.

## Features

### 🚨 SOS Trigger
- **Live Location**: Fetches user's current location using `navigator.geolocation`
- **Emergency Message**: Creates structured SOS messages with:
  - Unique user ID
  - Timestamp
  - GPS coordinates (lat, lng)
  - Status: "SOS"
  - Relay path tracking
  - Hop count

### 🌐 Peer-to-Peer Mesh Connectivity
- **WebRTC Data Channels**: Real-time peer-to-peer communication
- **Web Bluetooth**: Device discovery and connection (when supported)
- **Signaling Server**: WebSocket-based signaling for WebRTC handshake
- **Mesh Relay**: Messages propagate across all connected peers automatically

### 📊 Real-time Visualization
- **Live Stepper Animation**: Shows relay chain as "Me → Peer_123 → Peer_456"
- **Connected Peers List**: Real-time updates as devices join/leave
- **SOS Messages Log**: Complete history of all received messages
- **Relay Steps Tracking**: Detailed hop-by-hop message propagation

### 🔐 Message Handling
- **Duplicate Prevention**: Uses message IDs to prevent infinite loops
- **Relay Confirmation**: Visual updates when peers receive messages
- **Message Logging**: Persistent log of all SOS communications
- **Path Tracking**: Complete relay path for each message

## Technical Architecture

### Core Services

#### EmergencyMeshService (`src/services/EmergencyMeshService.ts`)
- Main service managing peer connections and message relay
- Handles WebRTC and Bluetooth connections
- Manages SOS message creation and broadcasting
- Implements mesh relay logic with duplicate prevention

#### WebRTCSignalingService (`src/services/WebRTCSignalingService.ts`)
- WebSocket-based signaling for WebRTC peer connections
- Handles offer/answer/candidate exchange
- Manages room-based peer discovery
- Automatic reconnection with exponential backoff

#### EmergencyMeshSOS (`src/components/EmergencyMeshSOS.tsx`)
- React component providing the complete UI
- Real-time status updates and visualizations
- Permission handling for location and Bluetooth
- Error handling and user feedback

### Signaling Server (`signaling-server.js`)
- Node.js WebSocket server for peer discovery
- Room-based peer management
- Message routing between peers
- Handles peer join/leave events

## Setup and Usage

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Signaling Server
```bash
# Start signaling server only
npm run signaling

# Or start both signaling server and Next.js dev server
npm run dev:full
```

### 3. Access the Application
1. Open `http://localhost:3000` in multiple browser tabs/windows
2. Navigate to "Emergency Mesh SOS" from the sidebar
3. Click "Enable Mesh" to start peer discovery
4. Grant location and Bluetooth permissions when prompted

### 4. Test the System
1. Open the same page in multiple browser instances
2. Each instance should automatically discover and connect to others
3. Click the red "SOS" button to send an emergency message
4. Watch the message propagate through the mesh network
5. Observe the relay chain animation and message logs

## API Reference

### EmergencyMeshService

#### Methods
- `enable()`: Initialize the mesh network
- `disable()`: Shut down all connections
- `sendSOS()`: Send an emergency SOS message
- `getPeers()`: Get list of connected peers
- `getSOSMessages()`: Get all received SOS messages
- `getRelaySteps()`: Get relay chain steps

#### Events
- `status`: Mesh enabled/disabled status
- `peers-updated`: Peer list changes
- `sos-sent`: SOS message sent successfully
- `sos-received`: SOS message received from peer
- `relay-step`: Message relayed to another peer
- `error`: Error occurred

### WebRTCSignalingService

#### Methods
- `connect()`: Connect to signaling server
- `disconnect()`: Disconnect from server
- `sendOffer(to, offer)`: Send WebRTC offer
- `sendAnswer(to, answer)`: Send WebRTC answer
- `sendCandidate(to, candidate)`: Send ICE candidate
- `joinRoom(roomId)`: Join a peer room
- `leaveRoom(roomId)`: Leave current room

## Browser Compatibility

### WebRTC Support
- ✅ Chrome 56+
- ✅ Firefox 52+
- ✅ Safari 11+
- ✅ Edge 79+

### Web Bluetooth Support
- ✅ Chrome 56+ (Android/ChromeOS)
- ❌ Firefox (not supported)
- ❌ Safari (not supported)
- ❌ Edge (not supported)

### Geolocation Support
- ✅ All modern browsers

## Security Considerations

### Data Privacy
- All communications are peer-to-peer (no central server stores messages)
- Location data is only shared during active SOS events
- Messages are not persisted beyond the session

### Network Security
- WebRTC connections use DTLS encryption
- Signaling server only facilitates connection setup
- No message content is stored on the signaling server

### Permission Handling
- Location access required for SOS functionality
- Bluetooth access optional (WebRTC works without it)
- Graceful degradation when permissions are denied

## Future Enhancements

### Planned Features
1. **WiFi Direct Support**: Replace Bluetooth with WiFi Direct when available
2. **WebTransport Integration**: Use WebTransport API for better performance
3. **Blockchain Logging**: Add tamper-proof message logging to blockchain
4. **Encryption**: End-to-end encryption for message content
5. **Offline Storage**: Local storage for message history
6. **Push Notifications**: Background SOS alerts
7. **Group Management**: Create private mesh groups
8. **Message Types**: Support different emergency types (medical, security, etc.)

### Scalability Improvements
- **Mesh Optimization**: Intelligent routing to reduce hops
- **Connection Pooling**: Reuse connections for better performance
- **Load Balancing**: Distribute signaling across multiple servers
- **Geographic Clustering**: Group peers by location for efficiency

## Troubleshooting

### Common Issues

#### "Failed to connect to signaling server"
- Ensure signaling server is running on port 3001
- Check firewall settings
- Verify WebSocket support in browser

#### "No peers connected"
- Open multiple browser instances
- Check that all instances are on the same network
- Verify WebRTC is not blocked by corporate firewall

#### "Location permission denied"
- Grant location access in browser settings
- Ensure HTTPS is used (required for geolocation)
- Check browser geolocation API support

#### "Bluetooth not supported"
- This is normal on some browsers/devices
- WebRTC will still work for peer connections
- Consider using Chrome on Android for full Bluetooth support

### Debug Mode
Enable console logging by setting:
```javascript
localStorage.setItem('debug', 'emergency-mesh');
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is part of the Smart Tourist Safety application and follows the same licensing terms.





