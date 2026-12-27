# ⛏️ BitAxe Pool Manager — PWA

Progressive Web App Version des BitAxe Pool Managers. Läuft als Node.js-Server auf Ubuntu und ist über jeden Browser im Heimnetz erreichbar — auch als installierbare App auf dem iPhone.

## Installation auf Ubuntu Server

```bash
git clone https://github.com/<dein-username>/bitaxe-pool-manager.git
cd bitaxe-pool-manager/pwa
chmod +x install.sh
./install.sh
```

Das Script installiert Node.js, Dependencies und startet den Server automatisch mit PM2 (inkl. Autostart nach Reboot).

## Manueller Start

```bash
npm install
npm start
# → http://localhost:4000
```

## iPhone / iOS

1. Safari öffnen → `http://SERVER-IP:4000`
2. Teilen-Button → **"Zum Home-Bildschirm"**
3. App erscheint wie eine native App ohne Browser-UI

## PM2 Befehle

| Befehl | Aktion |
|---|---|
| `pm2 logs bitaxe-pwa` | Logs anzeigen |
| `pm2 restart bitaxe-pwa` | Neustart |
| `pm2 stop bitaxe-pwa` | Stoppen |
| `pm2 status` | Status |

## Port ändern

```bash
PORT=8080 node server.js
# oder in pm2:
pm2 start server.js --name bitaxe-pwa -- --env PORT=8080
```

## Daten

Gespeichert in `data.json` im Projektordner (Miner, Presets).

---

MIT © 2026 Gerd Kühner — *Entwickelt mit [Claude AI](https://claude.ai)*
