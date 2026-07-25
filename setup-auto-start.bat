@echo off
echo Setting up Emergency Mesh SOS to start automatically...

REM Create a scheduled task that starts the servers
schtasks /create /tn "Emergency Mesh SOS" /tr "cmd /c cd /d %CD% && start-mesh-persistent.bat" /sc onlogon /ru "%USERNAME%"

echo.
echo Emergency Mesh SOS will now start automatically when you log in!
echo.
echo To start it now, run: start-mesh-persistent.bat
echo To remove auto-start, run: schtasks /delete /tn "Emergency Mesh SOS" /f
pause





