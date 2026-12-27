const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const net  = require('net');

const dataPath = path.join(app.getPath('userData'), 'data.json');

function loadData() {
  try {
    if (fs.existsSync(dataPath)) return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  } catch (e) {}
  return {
    miners: [],
    presets: [
      { id: 'solo-ckpool', name: 'Solo — CKPool', icon: '⛏️', color: '#f7931a',
        pool_url: 'solo.ckpool.org', pool_port: 3333, pool_user: 'YOUR_BTC_ADDRESS',
        pool_password: 'x', difficulty: null, extranonce: false },
      { id: 'ocean', name: 'Ocean Pool', icon: '🌊', color: '#0ea5e9',
        pool_url: 'mine.ocean.xyz', pool_port: 3334, pool_user: 'YOUR_BTC_ADDRESS',
        pool_password: 'x', difficulty: null, extranonce: false },
      { id: 'public-pool', name: 'Public Pool', icon: '🔓', color: '#22c55e',
        pool_url: 'public-pool.io', pool_port: 21496, pool_user: 'YOUR_BTC_ADDRESS',
        pool_password: 'x', difficulty: null, extranonce: false }
    ]
  };
}

function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

function axeRequest(ip, method, reqPath, body = null, measureRtt = false) {
  return new Promise((resolve, reject) => {
    const bodyStr = body !== null ? JSON.stringify(body) : null;
    const headers = {};
    if (bodyStr !== null) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(bodyStr, 'utf8');
    }
    const options = { hostname: ip, port: 80, path: reqPath, method, timeout: 8000, headers };
    let t0 = null;
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let parsed;
        try { parsed = data ? JSON.parse(data) : {}; } catch (e) { parsed = data; }
        resolve({ status: res.statusCode, body: parsed, raw: data, ms: t0 ? Date.now() - t0 : null });
      });
    });
    // Start timer only after TCP connection is established — avoids DNS/socket overhead
    req.on('socket', (socket) => {
      socket.on('connect', () => { if (measureRtt) t0 = Date.now(); });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    if (bodyStr !== null) req.write(bodyStr);
    req.end();
  });
}

function tcpPing(ip, port = 80) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const sock = new net.Socket();
    sock.setTimeout(3000);
    sock.connect(port, ip, () => {
      const ms = Date.now() - t0;
      sock.destroy();
      resolve(ms);
    });
    sock.on('error', () => { sock.destroy(); resolve(null); });
    sock.on('timeout', () => { sock.destroy(); resolve(null); });
  });
}

function cleanURL(url) {
  return (url || '').replace(/^stratum\+tcp:\/\//i, '').replace(/^stratum:\/\//i, '').trim();
}

// Derive worker name: "btcAddress.minerName" (sanitized)
function buildWorker(base, minerName) {
  const safeName = (minerName || '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 40);
  const baseStr = (base || '').trim();
  return safeName ? `${baseStr}.${safeName}` : baseStr;
}

// slot: 1 = stratumURL/stratumPort/stratumUser/stratumPassword
//       2 = fallbackStratumURL/... 
function buildPayload(preset, minerName, slot = 1) {
  const url      = cleanURL(preset.pool_url);
  const port     = parseInt(preset.pool_port, 10);
  const user     = buildWorker(preset.pool_user, minerName);
  const password = preset.pool_password || 'x';

  let payload;
  if (slot === 1) {
    payload = { stratumURL: url, stratumPort: port, stratumUser: user, stratumPassword: password };
  } else {
    payload = { fallbackStratumURL: url, fallbackStratumPort: port, fallbackStratumUser: user, fallbackStratumPassword: password };
  }

  // Suggested difficulty & extranonce — correct field names per firmware source
  const diffVal = (preset.difficulty !== null && preset.difficulty !== '' && preset.difficulty !== undefined)
    ? parseInt(preset.difficulty, 10)
    : 0;
  if (slot === 2) {
    payload.fallbackStratumSuggestedDifficulty = Number.isNaN(diffVal) ? 0 : diffVal;
  } else {
    payload.stratumSuggestedDifficulty = Number.isNaN(diffVal) ? 0 : diffVal;
  }
  if (slot === 2) {
    payload.fallbackStratumExtranonceSubscribe = preset.extranonce ? 1 : 0;
  } else {
    payload.stratumExtranonceSubscribe = preset.extranonce ? 1 : 0;
  }
  return payload;
}

let mainWindow;
function createWindow() {
  const iconPath = path.join(__dirname, '..', 'assets', 'icon.png');
  mainWindow = new BrowserWindow({
    width: 1200, height: 820, minWidth: 900, minHeight: 720,
    frame: false, backgroundColor: '#0a0a0a', icon: iconPath,
    webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload.js') }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle('load-data', () => loadData());
ipcMain.handle('save-data', (_, data) => { saveData(data); return true; });
ipcMain.handle('window-minimize', () => mainWindow.minimize());
ipcMain.handle('window-maximize', () => { if (mainWindow.isMaximized()) mainWindow.unmaximize(); else mainWindow.maximize(); });
ipcMain.handle('window-close', () => mainWindow.close());

ipcMain.handle('fetch-miner-status', async (_, ip) => {
  try {
    const res = await axeRequest(ip, 'GET', '/api/system/info');
    if (res.status === 200) {
      const poolUrl  = (res.body.stratumURL || '').replace(/^stratum\+tcp:\/\//i, '').trim();
      const poolPort = parseInt(res.body.stratumPort, 10) || 3333;
      const poolMs   = poolUrl ? await tcpPing(poolUrl, poolPort) : null;
      return { success: true, data: res.body, poolMs };
    }
    return { success: false, error: `HTTP ${res.status}`, poolMs: null };
  } catch (e) { return { success: false, error: e.message, poolMs: null }; }
});

// Apply preset to a single miner
// slot 1 = primary stratum, slot 2 = fallback stratum
ipcMain.handle('apply-preset', async (_, { ip, minerName, preset, slot }) => {
  try {
    const payload = buildPayload(preset, minerName, slot || 1);
    const res = await axeRequest(ip, 'PATCH', '/api/system', payload);
    if (res.status === 200 || res.status === 204) {
      await axeRequest(ip, 'POST', '/api/system/restart');
      return { success: true };
    }
    return { success: false, error: `HTTP ${res.status} — ${res.raw}` };
  } catch (e) { return { success: false, error: e.message }; }
});

// Apply preset to all miners (each gets its own derived worker name)
ipcMain.handle('apply-preset-all', async (_, { miners, preset, slot }) => {
  const results = [];
  for (const miner of miners) {
    try {
      const payload = buildPayload(preset, miner.name, slot || 1);
      const res = await axeRequest(miner.ip, 'PATCH', '/api/system', payload);
      if (res.status === 200 || res.status === 204) {
        await axeRequest(miner.ip, 'POST', '/api/system/restart');
        results.push({ ip: miner.ip, name: miner.name, success: true });
      } else {
        results.push({ ip: miner.ip, name: miner.name, success: false, error: `HTTP ${res.status} — ${res.raw}` });
      }
    } catch (e) { results.push({ ip: miner.ip, name: miner.name, success: false, error: e.message }); }
  }
  return results;
});

// Read raw system/info to discover actual field names
ipcMain.handle('fetch-raw-info', async (_, ip) => {
  try {
    const res = await axeRequest(ip, 'GET', '/api/system/info');
    if (res.status === 200) return { success: true, data: res.body };
    return { success: false, error: `HTTP ${res.status}` };
  } catch (e) { return { success: false, error: e.message }; }
});
