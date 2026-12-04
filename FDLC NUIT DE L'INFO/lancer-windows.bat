@echo off
rem Double-cliquer pour lancer le serveur (Windows). Node.js doit etre installe.
cd /d "%~dp0"
start "" http://localhost:8046/museum-prototype.html
node serveur.js
pause
