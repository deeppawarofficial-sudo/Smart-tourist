# Emergency Mesh SOS Startup Script
Write-Host "Starting Emergency Mesh SOS System..." -ForegroundColor Green
Write-Host ""

# Start Signaling Server
Write-Host "1. Starting Signaling Server on port 3001..." -ForegroundColor Yellow
$signalingJob = Start-Job -ScriptBlock {
    Set-Location "D:\git\changes\SIH2025"
    node signaling-server.js
}

# Wait a moment for server to start
Write-Host "2. Waiting 3 seconds for server to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Start Next.js Server
Write-Host "3. Starting Next.js development server on port 3000..." -ForegroundColor Yellow
$nextjsJob = Start-Job -ScriptBlock {
    Set-Location "D:\git\changes\SIH2025"
    npm run dev
}

Write-Host ""
Write-Host "Both servers are now running!" -ForegroundColor Green
Write-Host "- Signaling Server: http://localhost:3001" -ForegroundColor Cyan
Write-Host "- Next.js App: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Open multiple browser tabs to test the mesh system." -ForegroundColor White
Write-Host ""
Write-Host "To stop the servers, run: Stop-Job -Id $($signalingJob.Id), $($nextjsJob.Id)" -ForegroundColor Red
Write-Host "Press Ctrl+C to exit this script (servers will keep running)" -ForegroundColor Red

# Keep the script running
try {
    while ($true) {
        Start-Sleep -Seconds 10
        Write-Host "." -NoNewline -ForegroundColor Gray
    }
} catch {
    Write-Host ""
    Write-Host "Script stopped. Servers are still running in background." -ForegroundColor Yellow
    Write-Host "To stop servers, run: Stop-Job -Id $($signalingJob.Id), $($nextjsJob.Id)" -ForegroundColor Red
}





