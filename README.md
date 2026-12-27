# ⛏️ BitAxe Pool Manager

> Fleet-Manager für BitAxe Miner — Pool-Presets verwalten und per Klick auf alle Miner deployen.

![Version](https://img.shields.io/badge/version-1.5.0-orange?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Made with Claude](https://img.shields.io/badge/made%20with-Claude%20AI-blueviolet?style=flat-square)

Zwei Varianten derselben App, beide sprechen direkt mit der AxeOS-API der Miner im lokalen Netz — keine Cloud, keine Accounts:

| Variante | Ordner | Für wen |
|---|---|---|
| 🖥 **Desktop (Electron)** | [`electron/`](./electron) | Windows, macOS, Linux — läuft lokal auf dem Rechner |
| 📱 **PWA (Node.js-Server)** | [`pwa/`](./pwa) | Ubuntu-Server im Heimnetz, bedienbar per Browser und als iPhone-App |

## Features

- ⚡ **Pool-Presets** mit URL, Port, Worker-Basis, Passwort, Suggested Difficulty und Extranonce Subscribe
- 🎯 **Slot 1 / Slot 2** — Preset als primären Pool oder als Fallback deployen
- 👷 **Auto-Workername** — `btcAdresse.MinerName`, individuell pro Miner
- 📡 **Live-Status** — Hashrate, Temperatur, Leistung (Auto-Refresh)
- 🌐 **Pool-Latenz** per TCP-Ping zum Stratum-Server
- 🖥 **Fleet-Ansicht** mit „Auf alle anwenden"
- 🔍 **API-Inspektor** — zeigt die echten Feldnamen der Firmware
- 🎨 **4 Themes** und einstellbare Schriftgröße

## Schnellstart

```bash
git clone https://github.com/<dein-username>/bitaxe-pool-manager.git
cd bitaxe-pool-manager
```

- **Desktop:** `cd electron && npm install && npm start` → [Details](./electron/README.md)
- **PWA/Server:** `cd pwa && ./install.sh` → [Details](./pwa/README.md)

## Getestete Hardware

- BitAxe Supra 401 (BM1368)
- GT800 Turbo

## Hinweis zu Daten

Miner-IPs und BTC-Adressen werden nur lokal in `data.json` gespeichert. Die Datei steht in der `.gitignore` und gehört nicht ins Repository.

## Changelog

Siehe [CHANGELOG.md](./CHANGELOG.md).

## Lizenz

MIT © 2026 [Gerd Kühner](mailto:kuehner.g@gmail.com) — siehe [LICENSE](./LICENSE)

*Entwickelt mit [Claude](https://claude.ai) von Anthropic*
