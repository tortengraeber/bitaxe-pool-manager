# ⛏️ BitAxe Pool Manager — Desktop (Electron)

> Lokaler Fleet-Manager für BitAxe Miner — Pool-Presets verwalten, per Klick deployen.

![Version](https://img.shields.io/badge/version-1.5.0-orange?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Electron](https://img.shields.io/badge/electron-28-blue?style=flat-square)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey?style=flat-square)
![Made with Claude](https://img.shields.io/badge/made%20with-Claude%20AI-blueviolet?style=flat-square)

---

## Features

| | |
|---|---|
| ⚡ **Pool-Presets** | URL, Port, Worker-Basis, Passwort, Suggested Difficulty, Extranonce Subscribe |
| 🎯 **Slot 1 / Slot 2** | Preset als primären Pool oder Fallback-Pool deployen |
| 👷 **Auto-Workername** | Wird automatisch als `btcAdresse.MinerName` gesetzt — individuell pro Miner |
| 📡 **Live-Status** | Hashrate, Temperatur, Watt via AxeOS API (Auto-Refresh 60s) |
| 🌐 **Pool-Latenz** | TCP-Ping direkt zum Stratum-Server, farbkodiert angezeigt |
| 🖥 **Fleet-Ansicht** | Alle Miner auf einen Blick, "Auf alle anwenden" mit einem Klick |
| 🔍 **API-Inspektor** | Zeigt alle echten Feldnamen der Firmware live an |
| 🎨 **4 Themes** | Dark, Midnight, Matrix, Amber |
| 🔠 **Schriftgröße** | Einstellbar von 70% bis 140% |
| 💾 **Lokal** | Keine Cloud, keine Accounts — alles in `userData/data.json` |

---

## Installation

**Voraussetzung:** [Node.js ≥ 18](https://nodejs.org)

```bash
git clone https://github.com/<dein-username>/bitaxe-pool-manager.git
cd bitaxe-pool-manager/electron
npm install
npm start
```

---

## Build (ausführbare Datei)

```bash
npm run build
```

| Betriebssystem | Ausgabe |
|---|---|
| Windows | `dist/BitAxe Pool Manager Setup 1.5.0.exe` |
| macOS | `dist/BitAxe Pool Manager-1.5.0.dmg` |
| Linux | `dist/BitAxe Pool Manager-1.5.0.AppImage` |

> ⚠ Es kann nur für das eigene Betriebssystem gebaut werden.

---

## Verwendete AxeOS API-Endpunkte

| Methode | Pfad | Zweck |
|---|---|---|
| `GET` | `/api/system/info` | Status, Hashrate, Temp, Watt |
| `PATCH` | `/api/system` | Pool-Einstellungen setzen |
| `POST` | `/api/system/restart` | Miner neu starten |

### Feldnamen (AxeOS)

**Slot 1 (primär)**

| Feld | API-Name |
|---|---|
| Pool URL | `stratumURL` |
| Port | `stratumPort` |
| Worker | `stratumUser` |
| Passwort | `stratumPassword` |
| Suggested Difficulty | `stratumSuggestedDifficulty` |
| Extranonce Subscribe | `stratumExtranonceSubscribe` |

**Slot 2 (Fallback)**

| Feld | API-Name |
|---|---|
| Pool URL | `fallbackStratumURL` |
| Port | `fallbackStratumPort` |
| Worker | `fallbackStratumUser` |
| Passwort | `fallbackStratumPassword` |
| Suggested Difficulty | `fallbackStratumSuggestedDifficulty` |
| Extranonce Subscribe | `fallbackStratumExtranonceSubscribe` |

---

## Getestete Hardware

- BitAxe Supra 401 (BM1368)

---

## Technische Details

- Electron 28 + Node.js `http` / `net` (keine externen HTTP-Dependencies)
- Expliziter `Content-Length` Header für ESP32-Kompatibilität
- `stratum+tcp://` Präfix wird automatisch entfernt
- Timeout: 8s pro Request
- Frameless Window mit custom Titlebar
- Fonts: JetBrains Mono + Space Grotesk (Google Fonts)

---

## Changelog

Siehe [CHANGELOG.md](../CHANGELOG.md)

---

## Lizenz

MIT © 2026 [Gerd Kühner](mailto:kuehner.g@gmail.com)

---

*Entwickelt mit [Claude AI](https://claude.ai) by Anthropic*
