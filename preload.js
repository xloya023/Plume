const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  get: () => ipcRenderer.invoke('db:get'),
  set: d => ipcRenderer.invoke('db:set', d),
  onChange: f => ipcRenderer.on('db:changed', () => f())
});
