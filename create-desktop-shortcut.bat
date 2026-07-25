@echo off
echo Creating desktop shortcut for Emergency Mesh SOS...

set "desktop=%USERPROFILE%\Desktop"
set "target=%CD%\start-mesh-persistent.bat"

echo [InternetShortcut] > "%desktop%\Emergency Mesh SOS.url"
echo URL=file:///%target% >> "%desktop%\Emergency Mesh SOS.url"
echo IconFile=%target% >> "%desktop%\Emergency Mesh SOS.url"
echo IconIndex=0 >> "%desktop%\Emergency Mesh SOS.url"

echo Desktop shortcut created!
echo You can now double-click "Emergency Mesh SOS" on your desktop.
pause





