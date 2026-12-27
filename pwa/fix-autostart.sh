#!/bin/bash
# BitAxe PWA — PM2 Autostart reparieren (für bestehende Installationen)
set -e

echo "⛏  BitAxe PWA — PM2 Autostart Fix"
echo "===================================="

# Systemd-Unit für PM2 anlegen
echo "→ Erstelle PM2 systemd-Dienst..."
STARTUP_CMD=$(pm2 startup systemd -u $USER --hp $HOME 2>&1 | grep "sudo env" | head -1)

if [ -z "$STARTUP_CMD" ]; then
  echo "✗ Konnte PM2 startup-Befehl nicht ermitteln. Versuche manuell..."
  sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u $USER --hp $HOME
else
  eval sudo $STARTUP_CMD
fi

# Sicherstellen dass bitaxe-pwa läuft
pm2 describe bitaxe-pwa &>/dev/null || pm2 start /home/$USER/bitaxe-pwa/server.js --name bitaxe-pwa

# Prozessliste speichern (wird beim Booten wiederhergestellt)
pm2 save --force

echo ""
echo "✅ Autostart eingerichtet!"
echo ""
echo "Test — Server jetzt neustarten und prüfen:"
echo "  sudo reboot"
echo ""
echo "Nach Neustart sollte laufen:"
echo "  pm2 status"
echo ""
