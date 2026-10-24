import { app } from "electron";
import path from "node:path";
import * as fs from "node:fs";
import { ApplicationConfig } from "@/models/application-config.model";

export function useAppConfigService() {
  const filePath = path.join(app.getPath("userData"), "config.json");

  function create(): ApplicationConfig {
    const config = new ApplicationConfig();
    const data = JSON.stringify(config.toJson(), null, 2);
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
    return new ApplicationConfig().fromJson(jsonData);
  }

  function save(applicationConfig: ApplicationConfig): ApplicationConfig {
    const jsonData = applicationConfig.toJson();
    const jsonString = JSON.stringify(jsonData, null, 2);
    fs.writeFile(filePath, jsonString, (err) => {
      if (err) throw err;
    });
    return applicationConfig;
  }

  return {
    filePath,
    load,
    save,
  };
}
