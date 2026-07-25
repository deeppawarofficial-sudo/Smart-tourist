@echo off
echo Starting Emergency Mesh SOS System...
echo.
echo 1. Starting Signaling Server on port 3001...
start "Signaling Server" /min cmd /c "cd /d %~dp0 && node signaling-server.js && pause"
echo.
echo 2. Waiting 3 seconds for server to start...
timeout /t 3 /nobreak > nul
echo.
echo 3. Starting Next.js development server on port 3000...
start "Next.js Dev Server" /min cmd /c "cd /d %~dp0 && npm run dev && pause"
echo.
echo Both servers are now running in separate windows!
echo - Signaling Server: http://localhost:3001
echo - Next.js App: http://localhost:3000
echo.
echo The servers will continue running even if you close this window.
echo To stop the servers, close the individual server windows.
echo.
echo Open multiple browser tabs to test the mesh system.
pause





