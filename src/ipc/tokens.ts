import { app, ipcMain, safeStorage } from "electron";
import path from "node:path";
import * as fs from "node:fs";

export function registerTokensIpc() {
  const filePath = path.join(app.getPath("userData"), "tokens.json");

  function loadTokens(): Record<string, string> {
    const exists = fs.existsSync(filePath);
    if (!exists) return {};
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  }

  function saveTokens(tokens: Record<string, string>) {
    const json = JSON.stringify(tokens, null, 2);
    fs.writeFileSync(filePath, json, "utf8");
  }

  ipcMain.handle("token:get", async (_event, instanceId: string) => {
    const tokens = loadTokens();
    const encrypted = tokens[instanceId];
    if (!encrypted) return null;
    const buffer = Buffer.from(encrypted, "base64");
    const decrypted = await safeStorage.decryptStringAsync(buffer);
    return decrypted.result;
  });

  ipcMain.handle(
    "token:set",
    async (_event, payload: { instanceId: string; token: string }) => {
      const tokens = loadTokens();
      tokens[payload.instanceId] = (
        await safeStorage.encryptStringAsync(payload.token)
      ).toString("base64");
      saveTokens(tokens);
      return true;
    },
  );
}
