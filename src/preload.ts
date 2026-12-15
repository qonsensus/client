// oxlint-disable eslint-plugin-unicorn/no-empty-file
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from "electron";
import { ApplicationConfig } from "@/models/application-config.model";

export type IpcWindow = Window & {
  appConfig: {
    get: () => Promise<ApplicationConfig>;
    set: (data: ApplicationConfig) => Promise<ApplicationConfig>;
  };
  token: {
    get: (instanceId: string) => Promise<string | null>;
    set: (instanceId: string, token: string) => Promise<boolean>;
  };
};

contextBridge.exposeInMainWorld("appConfig", {
  get: () => ipcRenderer.invoke("config:get"),
  set: (data: ApplicationConfig) => ipcRenderer.invoke("config:set", data),
});

contextBridge.exposeInMainWorld("token", {
  get: (instanceId: string) => ipcRenderer.invoke("token:get", instanceId),
  set: (instanceId: string, token: string) =>
    ipcRenderer.invoke("token:set", { instanceId, token }),
});
