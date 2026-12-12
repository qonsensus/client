import { defineStore } from 'pinia';
import {
  ApplicationConfig,
  ServerInstance,
} from '@/models/application-config.model';
import { string } from 'zod';
import { InstanceDataDto } from '@/models/backend-schemas.model';
import { IpcWindow } from '@/preload';

export const useAppConfigStore = defineStore('AppConfigStore', () => {
  async function get() {
    return await (window as unknown as IpcWindow).appConfig.get();
  }

  async function set(config: ApplicationConfig) {
    console.log('config:', config);
    await (window as unknown as IpcWindow).appConfig.set(config);
  }

  async function getInstance(id: string): Promise<ServerInstance> {
    const appConfig = await get();
    string().uuid().parse(id);

    const found = appConfig.instances.find((instance) => instance.id === id);
    if (!found) throw new Error(`Instance '${id}' not found.`);
    return found;
  }

  async function getDefaultInstance(): Promise<ServerInstance | undefined> {
    const appConfig = await get();
    if (appConfig.instances.length == 0) return undefined;
    appConfig.instances.sort((a, b) => a.lastUsed - b.lastUsed);
    appConfig.instances[0].lastUsed = Date.now();
    await set(appConfig);
    return appConfig.instances[0];
  }

  async function removeInstance(id: string): Promise<ServerInstance> {
    const appConfig = await get();
    const found = await getInstance(id);
    const index = appConfig.instances.indexOf(found);
    appConfig.instances.splice(index, 1);
    appConfig.lastUpdated = Date.now();
    await set(appConfig);
    return found;
  }

  async function addInstance(
    instanceData: InstanceDataDto,
  ): Promise<ServerInstance> {
    if (await getInstance(instanceData.id))
      throw new Error('Instance already registered.');
    const appConfig = await get();
    // validation
    string().url().parse(instanceData.fullUrl);

    const newInstance: ServerInstance = {
      id: instanceData.id,
      name: instanceData.name,
      url: instanceData.fullUrl,
      createdAt: Date.now(),
      lastUsed: Date.now(),
    };
    appConfig.instances.push(newInstance);

    appConfig.lastUpdated = Date.now();
    await set(appConfig);
    return newInstance;
  }

  return {
    getFullConfig: get,
    getInstance,
    getDefaultInstance,
    addInstance,
    removeInstance,
  };
});
