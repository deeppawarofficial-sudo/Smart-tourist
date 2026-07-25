@echo off
echo Starting Emergency Mesh SOS System...
echo.
echo 1. Starting Signaling Server on port 3001...
start "Signaling Server" cmd /k "node signaling-server.js"
echo.
echo 2. Waiting 3 seconds for server to start...
timeout /t 3 /nobreak > nul
echo.
echo 3. Starting Next.js development server on port 3000...
start "Next.js Dev Server" cmd /k "npm run dev"
echo.
echo Both servers are now running!
echo - Signaling Server: http://localhost:3001
echo - Next.js App: http://localhost:3000
echo.
echo Open multiple browser tabs to test the mesh system.
pause





