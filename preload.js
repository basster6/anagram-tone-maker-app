const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  setup: () => ipcRenderer.invoke("setup"),
  status: () => ipcRenderer.invoke("status"),
  connect: (key, on) => ipcRenderer.invoke("connect", key, on),
  doctor: () => ipcRenderer.invoke("doctor"),
  studio: lang => ipcRenderer.invoke("studio", lang),
  openFolder: () => ipcRenderer.invoke("open-folder"),
  version: () => ipcRenderer.invoke("version"),
  suite: on => ipcRenderer.invoke("suite", on),
  tone3000: key => ipcRenderer.invoke("tone3000", key),
  updateCheck: () => ipcRenderer.invoke("update-check"),
  updateInstall: () => ipcRenderer.invoke("update-install"),
  onUpdateProgress: fn => ipcRenderer.on("update-progress", (_e, p) => fn(p)),
  onProgress: fn => ipcRenderer.on("progress", (_e, p) => fn(p)),
});
