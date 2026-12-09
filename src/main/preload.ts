// The only bridge between the pages and the main process: named calls, no access to Node or Electron itself.
import { contextBridge, ipcRenderer } from 'electron';
import type { KkangApi, PanelOp, PanelView } from '../api.ts';

const api: KkangApi = {
  hover: (over) => ipcRenderer.send('kang:hover', over),
  dragStart: () => ipcRenderer.send('kang:drag-start'),
  drag: (dx, dy) => ipcRenderer.send('kang:drag', dx, dy),
  dragEnd: () => ipcRenderer.send('kang:drag-end'),
  click: () => ipcRenderer.send('kang:click'),
  onSpeechOnly: (cb) => void ipcRenderer.on('kang:speech-only', (_e, enabled: boolean) => cb(enabled)),
  onSay: (cb) => void ipcRenderer.on('kang:say', (_e, text: string) => cb(text)),
  onScale: (cb) => void ipcRenderer.on('kang:scale', (_e, scale: number) => cb(scale)),
  settingsGet: () => ipcRenderer.invoke('settings:get'),
  changeSetting: (change) => ipcRenderer.send('settings:change', change),
  onSettings: (cb) => void ipcRenderer.on('settings:view', (_e, view) => cb(view)),
  openMenu: () => ipcRenderer.send('settings:menu'),
  panelGet: () => ipcRenderer.invoke('panel:get') as Promise<PanelView>,
  panelOp: (op: PanelOp) => ipcRenderer.send('panel:op', op),
  onPanel: (cb) => void ipcRenderer.on('panel:view', (_e, view: PanelView) => cb(view)),
  welcomePick: (spice, lang) => ipcRenderer.send('welcome:pick', spice, lang),
};

contextBridge.exposeInMainWorld('kkang', api);
