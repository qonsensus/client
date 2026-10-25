// oxlint-disable eslint-plugin-unicorn/no-empty-file
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from 'electron';
import { ApplicationConfig } from '@/models/application-config.model';

contextBridge.exposeInMainWorld('appConfig', {
  get: () => ipcRenderer.invoke('config:get'),
  set: (data: ApplicationConfig) => ipcRenderer.invoke('config:set', data),
});
