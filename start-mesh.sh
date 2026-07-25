#!/bin/bash

echo "Starting Emergency Mesh SOS System..."
echo ""
echo "1. Starting Signaling Server on port 3001..."
gnome-terminal -- bash -c "node signaling-server.js; exec bash" &
echo ""
echo "2. Waiting 3 seconds for server to start..."
sleep 3
echo ""
echo "3. Starting Next.js development server on port 3000..."
gnome-terminal -- bash -c "npm run dev; exec bash" &
echo ""
echo "Both servers are now running!"
echo "- Signaling Server: http://localhost:3001"
echo "- Next.js App: http://localhost:3000"
echo ""
echo "Open multiple browser tabs to test the mesh system."





