#!/bin/bash
# Double-cliquer pour lancer le serveur (macOS). Node.js doit être installé.
cd "$(dirname "$0")"
( sleep 1; open "http://localhost:${PORT:-8046}/museum-prototype.html" ) &
node serveur.js
