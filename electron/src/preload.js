const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  loadData:        ()     => ipcRenderer.invoke('load-data'),
  saveData:        (data) => ipcRenderer.invoke('save-data', data),
  fetchMinerStatus:(ip)   => ipcRenderer.invoke('fetch-miner-status', ip),
  applyPreset:     (args) => ipcRenderer.invoke('apply-preset', args),
  applyPresetAll:  (args) => ipcRenderer.invoke('apply-preset-all', args),
  fetchRawInfo:    (ip)   => ipcRenderer.invoke('fetch-raw-info', ip),
  minimize:        ()     => ipcRenderer.invoke('window-minimize'),
  maximize:        ()     => ipcRenderer.invoke('window-maximize'),
  close:           ()     => ipcRenderer.invoke('window-close'),
});
