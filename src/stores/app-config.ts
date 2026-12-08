import { defineStore } from "pinia";
import {
  ApplicationConfig,
  ServerInstance,
} from "@/models/application-config.model";
import { ref } from "vue";
import { string } from "zod";
import { InstanceDataDto } from "@/models/backend-schemas.model";

export const useAppConfigStore = defineStore("AppConfigStore", () => {
  const appConfig = ref<ApplicationConfig>();

  async function load() {
    appConfig.value! = (await (
      window as any
    ).appConfig.get()) as ApplicationConfig;
  }

  async function save() {
    await (window as any).appConfig.set(appConfig.value!);
  }

  async function getFullConfig(): Promise<ApplicationConfig> {
    if (!appConfig.value) await load();
    return appConfig.value!;
  }

  async function getInstance(id: string): Promise<ServerInstance> {
    if (!appConfig.value) await load();
    // validate
    string().uuid().parse(id);

    const found = appConfig.value!.instances.find(
      (instance) => instance.id === id,
    );
    if (!found) throw new Error(`Instance '${id}' not found.`);
    return found;
  }

  async function getDefaultInstance(): Promise<ServerInstance | undefined> {
    if (!appConfig.value) await load();
    console.log(appConfig.value!.instances.length);
    if (appConfig.value!.instances.length == 0) return undefined;
    appConfig.value!.instances.sort(
      (a, b) => new Date(a.lastUsed).getTime() - new Date(b.lastUsed).getTime(),
    );
    appConfig.value!.instances[0].lastUsed = new Date().toISOString();
    await save();
    return appConfig.value!.instances[0];
  }

  async function removeInstance(id: string): Promise<ServerInstance> {
    if (!appConfig.value) await load();
    const found = await getInstance(id);
    const index = appConfig.value!.instances.indexOf(found);
    appConfig.value!.instances.splice(index, 1);
    appConfig.value!.lastUpdated = new Date();
    await save();
    return found;
  }

  async function addInstance(
    instanceData: InstanceDataDto,
  ): Promise<ServerInstance> {
    // validation
    string().url().parse(instanceData.fullUrl);

    const newInstance: ServerInstance = {
      id: instanceData.id,
      name: instanceData.name,
      url: instanceData.fullUrl,
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
    };
    appConfig.value!.instances.push(newInstance);

    appConfig.value!.lastUpdated = new Date();
    await save();
    return newInstance;
  }

  return {
    getFullConfig,
    getDefaultInstance,
    removeInstance,
    addInstance,
  };
});
