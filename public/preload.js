const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  showError: (title, content) => ipcRenderer.invoke('show-error', title, content),
  showInfo: (title, content) => ipcRenderer.invoke('show-info', title, content),
  onBotData: (callback) => ipcRenderer.on('bot-data', callback),
  onBotStatus: (callback) => ipcRenderer.on('bot-status', callback),
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
}); 