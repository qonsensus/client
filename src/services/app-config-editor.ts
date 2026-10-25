import {
  ApplicationConfig,
  ServerInstance,
} from '@/models/application-config.model';
import { string } from 'zod';
import { v4 } from 'uuid';

export function useAppConfigEditor(config: ApplicationConfig) {
  function getInstance(id: string): ServerInstance {
    // validate
    string().uuid().parse(id);

    const found = config!.instances.find((instance) => instance.id === id);
    if (!found) throw new Error(`Instance '${id}' not found.`);
    return found;
  }

  function getDefaultInstance(): ServerInstance | undefined {
    if (config!.instances.length === 0) return undefined;
    config!.instances.sort(
      (a, b) => a.lastUsed.getTime() - b.lastUsed.getTime(),
    );
    config!.instances[0].lastUsed = new Date();
    return config!.instances[0];
  }

  function removeInstance(id: string): ServerInstance {
    const found = getInstance(id);
    const index = config!.instances.indexOf(found);
    config!.instances.splice(index, 1);
    config!.lastUpdated = new Date();
    return found;
  }

  function addInstance(url: string): ServerInstance {
    // validation
    string().url().parse(url);

    const newInstance: ServerInstance = {
      createdAt: new Date(),
      lastUsed: new Date(),
      url,
      id: v4(),
    };
    config!.instances.push(newInstance);

    config!.lastUpdated = new Date();
    return newInstance;
  }

  return {
    getInstance,
    getDefaultInstance,
    removeInstance,
    addInstance,
  };
}
