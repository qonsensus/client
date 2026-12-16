import { app, safeStorage } from "electron";
import { join } from "node:path";
import { readFile, writeFile, rename } from "node:fs/promises";

const file = () => join(app.getPath("userData"), "brk.bin");

async function assertSecure() {
  if (!(await safeStorage.isAsyncEncryptionAvailable()))
    throw new Error("OS key storage unavailable");
  // fallback to hardcoded password on Linux with no keyring
  if (
    process.platform === "linux" &&
    safeStorage.getSelectedStorageBackend() === "basic_text"
  )
    throw new Error("No secure keyring available");
}

export async function saveBrk(brk: Uint8Array) {
  await assertSecure();
  const enc = await safeStorage.encryptStringAsync(
    Buffer.from(brk).toString("base64"),
  );
  await writeFile(file() + ".tmp", enc, { mode: 0o600 });
  await rename(file() + ".tmp", file());
}

export async function loadBrk(): Promise<Buffer | null> {
  try {
    await assertSecure();
    return Buffer.from(
      (await safeStorage.decryptStringAsync(await readFile(file()))).result,
      "base64",
    );
  } catch (e) {
    if ((e as Record<string, string>).code === "ENOENT") return null;
    throw e;
  }
}
