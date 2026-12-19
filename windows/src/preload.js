'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('meetube', {
  search: (q, limit) => ipcRenderer.invoke('search', q, limit),
  channel: (id, limit) => ipcRenderer.invoke('channel', id, limit),
  video: id => ipcRenderer.invoke('video', id),
  comments: id => ipcRenderer.invoke('comments', id),
  appInfo: () => ipcRenderer.invoke('app-info'),
  download: (id, height) => ipcRenderer.invoke('download', id, height),
  openDownloads: () => ipcRenderer.invoke('open-downloads'),
  showFile: file => ipcRenderer.invoke('show-file', file),
  openExternal: url => ipcRenderer.invoke('open-external', url),
  checkUpdate: () => ipcRenderer.invoke('check-update'),
  installUpdate: url => ipcRenderer.invoke('install-update', url),
  updateEngine: () => ipcRenderer.invoke('update-engine'),
  onDownloadProgress: cb => ipcRenderer.on('download-progress', (_e, d) => cb(d)),
  onUpdateProgress: cb => ipcRenderer.on('update-progress', (_e, pct) => cb(pct))
});
