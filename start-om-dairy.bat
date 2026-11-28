@echo off
cd /d "%~dp0"
echo Starting OM Dairy App...
start "" http://localhost:3000
node server.js
pause
