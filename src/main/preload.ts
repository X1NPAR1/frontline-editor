import { contextBridge, ipcRenderer } from 'electron'
contextBridge.exposeInMainWorld('fe', { call: (c: string, ...a: any[]) => ipcRenderer.invoke(c, ...a), on: (c: string, f: (d: any) => void) => { const g = (_e: any, d: any) => f(d); ipcRenderer.on(c, g); return () => { ipcRenderer.removeListener(c, g) } }, closeOk: () => ipcRenderer.send('close-ok') })
