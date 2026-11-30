const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  setup: () => ipcRenderer.invoke("setup"),
  status: () => ipcRenderer.invoke("status"),
  connect: (key, on) => ipcRenderer.invoke("connect", key, on),
  doctor: () => ipcRenderer.invoke("doctor"),
  studio: lang => ipcRenderer.invoke("studio", lang),
  openFolder: () => ipcRenderer.invoke("open-folder"),
  version: () => ipcRenderer.invoke("version"),
  onProgress: fn => ipcRenderer.on("progress", (_e, p) => fn(p)),
});
