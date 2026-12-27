# Changelog — BitAxe Pool Manager

## v1.5 (2026-03-04)

### Neu
- **Suggested Difficulty** pro Preset konfigurierbar (Zahlenwert, leer = Pool entscheidet)
- **Extranonce Subscribe** pro Preset als Checkbox
- Korrekte API-Feldnamen: `stratumSuggestedDifficulty`, `stratumExtranonceSubscribe`,
  `fallbackStratumSuggestedDifficulty`, `fallbackStratumExtranonceSubscribe`
- **🔍 API-Inspektor** auf jeder Miner-Karte — zeigt alle echten Feldnamen der Firmware live an

### Geändert
- Sidebar-Tags zeigen jetzt auch `diff:XXXX` und `EN+` für konfigurierte Felder

---

## v1.3.0

### Neu
- **Workername wird automatisch abgeleitet** aus dem Miner-Namen: `btcAdresse.MinerName`
- Vorschau des Workernamens direkt auf der Miner-Karte vor dem Speichern
- Jedes Preset ist ein eigenständiger Pool — kein eingebettetes Fallback-Feld mehr

### Geändert
- Miner-Modal erklärt Workername-Ableitung mit Beispiel
- `applyPresetAll` setzt pro Miner individuellen Workernamen

---

## v1.2.0

### Neu
- **Slot 1 / Slot 2** Buttons auf jeder Miner-Karte
  - Slot 1 → schreibt als primärer Pool (`stratumURL`)
  - Slot 2 → schreibt als Fallback-Pool (`fallbackStratumURL`)
- **"Auf alle anwenden"** mit separaten Slot-1- und Slot-2-Buttons
- Confirm-Modal zeigt welcher Slot auf wie viele Miner geschrieben wird

### Entfernt
- Fallback-Feld aus dem Preset-Modal (jedes Preset ist nun eigenständig)

---

## v1.1.0

### Neu
- **Fallback Pool** (Pool 2) als eigenes Feld im Preset
- **Frequenz & Spannung** pro Preset — setzt automatisch `overclockEnabled: 1`
- Sidebar-Tags: `↕ FB`, `550MHz`, `1200mV`

### Entfernt
- Debug-Panel aus der Toolbar

---

## v1.0.0 — Erstveröffentlichung

### Features
- Pool-Presets mit Name, Icon, Farbe, URL, Port, Worker, Passwort
- Miner-Verwaltung mit IP, Name, Modell
- Live-Status: Hashrate, Temperatur, Watt via AxeOS API
- 1-Klick Apply auf einzelne Miner oder alle gleichzeitig
- Vorinstallierte Presets: Solo CKPool, Ocean, Public Pool
- Auto-Refresh alle 60 Sekunden
- Lokale Datenspeicherung in `userData/data.json`
- Dark Industrial Design (JetBrains Mono, Space Grotesk)
- Frameless custom Titlebar

### Technische Details
- Electron + Node.js http (kein axios)
- Expliziter `Content-Length` Header für ESP32-Kompatibilität
- URL-Bereinigung: `stratum+tcp://` Präfix wird automatisch entfernt
- Korrekte AxeOS API-Feldnamen: `stratumURL`, `stratumPort`, `stratumUser`, `stratumPassword`
