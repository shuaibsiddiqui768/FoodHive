const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  playAlarm: () => ipcRenderer.send('play-alarm'),
  stopAlarm: () => ipcRenderer.send('stop-alarm'),
  showNotification: (title, body, icon) =>
    ipcRenderer.invoke('show-notification', { title, body, icon }),
  onNewOrderSocket: (callback) => ipcRenderer.on('new-order-socket', (event, order) => callback(order)),
  removeNewOrderSocketListener: () => ipcRenderer.removeAllListeners('new-order-socket'),
});
