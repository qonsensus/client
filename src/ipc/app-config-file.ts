import { app, ipcMain } from "electron";
import path from "node:path";
import * as fs from "node:fs";
import { ApplicationConfig } from "@/models/application-config.model";

export function registerAppConfigFileIpc() {
  const filePath = path.join(app.getPath("userData"), "config.json");

  function create(): ApplicationConfig {
    const config: ApplicationConfig = {
      lastUpdated: new Date(),
      instances: [],
    };
    const data = JSON.stringify(config, null, 2);
    fs.writeFile(filePath, data, (err) => {
      if (err) throw err;
    });
    return config;
  }

  function load(): ApplicationConfig {
    const exist = fs.existsSync(filePath);
    if (!exist) return create();
    const jsonString = fs.readFileSync(filePath, "utf8");
    const jsonData = JSON.parse(jsonString);
    console.log(jsonData);
    return {
      lastUpdated: jsonData.lastUpdated,
      instances: jsonData.instances,
    };
  }

  function save(config: ApplicationConfig): ApplicationConfig {
    const jsonString = JSON.stringify(config, null, 2);
    fs.writeFile(filePath, jsonString, (err) => {
      if (err) throw err;
    });
    return config!;
  }

  ipcMain.handle("config:get", () => load());
  ipcMain.handle("config:set", (event, data: ApplicationConfig) => save(data));
}
