const express = require('express');
const http    = require('http');
const net     = require('net');
const fs      = require('fs');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Persist data ──────────────────────────────────────────────────────────
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {}
  return {
    miners: [],
    presets: [
      { id: 'solo-ckpool', name: 'Solo — CKPool', icon: '⛏️', color: '#f7931a',
        pool_url: 'solo.ckpool.org', pool_port: 3333, pool_user: 'YOUR_BTC_ADDRESS',
        pool_password: 'x', difficulty: 0, extranonce: false },
      { id: 'ocean', name: 'Ocean Pool', icon: '🌊', color: '#0ea5e9',
        pool_url: 'mine.ocean.xyz', pool_port: 3334, pool_user: 'YOUR_BTC_ADDRESS',
        pool_password: 'x', difficulty: 0, extranonce: false },
      { id: 'public-pool', name: 'Public Pool', icon: '🔓', color: '#22c55e',
        pool_url: 'public-pool.io', pool_port: 21496, pool_user: 'YOUR_BTC_ADDRESS',
        pool_password: 'x', difficulty: 0, extranonce: false }
    ]
  };
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ─── HTTP helper ───────────────────────────────────────────────────────────
function axeRequest(ip, method, reqPath, body = null) {
  return new Promise((resolve, reject) => {
    const bodyStr = body !== null ? JSON.stringify(body) : null;
    const headers = {};
    if (bodyStr !== null) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(bodyStr, 'utf8');
    }
    const options = { hostname: ip, port: 80, path: reqPath, method, timeout: 8000, headers };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let parsed;
        try { parsed = data ? JSON.parse(data) : {}; } catch (e) { parsed = data; }
        resolve({ status: res.statusCode, body: parsed, raw: data });
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    if (bodyStr !== null) req.write(bodyStr);
    req.end();
  });
}

function tcpPing(host, port = 80) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const sock = new net.Socket();
    sock.setTimeout(4000);
    sock.connect(port, host, () => { sock.destroy(); resolve(Date.now() - t0); });
    sock.on('error',   () => { sock.destroy(); resolve(null); });
    sock.on('timeout', () => { sock.destroy(); resolve(null); });
  });
}

function cleanURL(url) {
  return (url || '').replace(/^stratum\+tcp:\/\//i, '').replace(/^stratum:\/\//i, '').trim();
}

function buildWorker(base, minerName) {
  const safe = (minerName || '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 40);
  return safe ? `${base || ''}.${safe}` : (base || '');
}

function buildPayload(preset, minerName, slot = 1) {
  const url      = cleanURL(preset.pool_url);
  const port     = parseInt(preset.pool_port, 10);
  const user     = buildWorker(preset.pool_user, minerName);
  const password = preset.pool_password || 'x';

  let payload;
  if (slot === 2) {
    payload = { fallbackStratumURL: url, fallbackStratumPort: port,
                fallbackStratumUser: user, fallbackStratumPassword: password };
  } else {
    payload = { stratumURL: url, stratumPort: port,
                stratumUser: user, stratumPassword: password };
  }

  const diffVal = (preset.difficulty !== null && preset.difficulty !== '' && preset.difficulty !== undefined)
    ? parseInt(preset.difficulty, 10) : 0;
  if (slot === 2) {
    payload.fallbackStratumSuggestedDifficulty  = Number.isNaN(diffVal) ? 0 : diffVal;
    payload.fallbackStratumExtranonceSubscribe  = preset.extranonce ? 1 : 0;
  } else {
    payload.stratumSuggestedDifficulty  = Number.isNaN(diffVal) ? 0 : diffVal;
    payload.stratumExtranonceSubscribe  = preset.extranonce ? 1 : 0;
  }
  return payload;
}

// ─── API Routes ────────────────────────────────────────────────────────────
app.get('/api/data', (req, res) => res.json(loadData()));

app.post('/api/data', (req, res) => {
  saveData(req.body);
  res.json({ ok: true });
});

app.get('/api/miner/status', async (req, res) => {
  const { ip } = req.query;
  if (!ip) return res.status(400).json({ error: 'ip required' });
  try {
    const info = await axeRequest(ip, 'GET', '/api/system/info');
    if (info.status !== 200) return res.json({ success: false, error: `HTTP ${info.status}` });
    const poolUrl  = (info.body.stratumURL || '').replace(/^stratum\+tcp:\/\//i, '').trim();
    const poolPort = parseInt(info.body.stratumPort, 10) || 3333;
    const poolMs   = poolUrl ? await tcpPing(poolUrl, poolPort) : null;
    res.json({ success: true, data: info.body, poolMs });
  } catch (e) { res.json({ success: false, error: e.message }); }
});

app.get('/api/miner/rawinfo', async (req, res) => {
  const { ip } = req.query;
  if (!ip) return res.status(400).json({ error: 'ip required' });
  try {
    const info = await axeRequest(ip, 'GET', '/api/system/info');
    res.json(info.status === 200 ? { success: true, data: info.body } : { success: false, error: `HTTP ${info.status}` });
  } catch (e) { res.json({ success: false, error: e.message }); }
});

app.post('/api/miner/apply', async (req, res) => {
  const { ip, minerName, preset, slot } = req.body;
  try {
    const payload = buildPayload(preset, minerName, slot || 1);
    const r = await axeRequest(ip, 'PATCH', '/api/system', payload);
    if (r.status === 200 || r.status === 204) {
      await axeRequest(ip, 'POST', '/api/system/restart');
      return res.json({ success: true });
    }
    res.json({ success: false, error: `HTTP ${r.status} — ${r.raw}` });
  } catch (e) { res.json({ success: false, error: e.message }); }
});

app.post('/api/miner/apply-all', async (req, res) => {
  const { miners, preset, slot } = req.body;
  const results = [];
  for (const miner of miners) {
    try {
      const payload = buildPayload(preset, miner.name, slot || 1);
      const r = await axeRequest(miner.ip, 'PATCH', '/api/system', payload);
      if (r.status === 200 || r.status === 204) {
        await axeRequest(miner.ip, 'POST', '/api/system/restart');
        results.push({ ip: miner.ip, name: miner.name, success: true });
      } else {
        results.push({ ip: miner.ip, name: miner.name, success: false, error: `HTTP ${r.status}` });
      }
    } catch (e) { results.push({ ip: miner.ip, name: miner.name, success: false, error: e.message }); }
  }
  res.json(results);
});

app.listen(PORT, () => {
  console.log(`\n⛏  BitAxe Pool Manager PWA`);
  console.log(`   http://localhost:${PORT}`);
  console.log(`   http://YOUR-SERVER-IP:${PORT}\n`);
});
