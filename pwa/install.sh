#!/bin/bash
# BitAxe Pool Manager PWA — Ubuntu Server Install Script
set -e

echo ""
echo "⛏  BitAxe Pool Manager PWA — Installation"
echo "==========================================="

# Node.js
if ! command -v node &>/dev/null; then
  echo "→ Installiere Node.js..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
else
  echo "✓ Node.js $(node -v) gefunden"
fi

# npm install
echo "→ Installiere Dependencies..."
npm install --production

# PM2
if ! command -v pm2 &>/dev/null; then
  echo "→ Installiere PM2..."
  sudo npm install -g pm2
fi

# PM2 Autostart beim Booten einrichten
echo "→ Richte PM2 Autostart ein..."
STARTUP_CMD=$(pm2 startup systemd -u $USER --hp $HOME 2>&1 | grep "sudo env" | head -1)
if [ -n "$STARTUP_CMD" ]; then
  eval sudo $STARTUP_CMD 2>/dev/null || true
fi

# Start mit PM2 (falls bereits läuft: reload statt neu starten)
pm2 describe bitaxe-pwa &>/dev/null && pm2 reload bitaxe-pwa || pm2 start server.js --name bitaxe-pwa
pm2 save --force

LOCAL_IP=$(hostname -I | awk '{print $1}')
echo ""
echo "✅ BitAxe Pool Manager PWA läuft!"
echo ""
echo "   Browser/iPhone:  http://${LOCAL_IP}:4000"
echo "   Logs:            pm2 logs bitaxe-pwa"
echo "   Neustart:        pm2 restart bitaxe-pwa"
echo "   Stopp:           pm2 stop bitaxe-pwa"
echo ""
echo "iPhone: Safari öffnen → Teilen → 'Zum Home-Bildschirm'"
echo ""
