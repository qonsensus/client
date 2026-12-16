import { ipcMain, type IpcMainInvokeEvent } from "electron";
import * as rk from "./recovery-key";
import { loadBrk, saveBrk } from "./brk-store";

let pendingBrk: Buffer | null = null;

function guard(e: IpcMainInvokeEvent) {
  // TODO: Adjust later if guard triggers falsely
  const url = e.senderFrame?.url ?? "";
  if (!(url.startsWith("file://") || url.startsWith("http://localhost")))
    throw new Error("Forbidden");
}

export type BackupStatusResponse = Promise<{ hasBrk: boolean }>;
export type BackupPrepareResponse = Promise<{
  recoveryKey: string;
  wrapped: string;
}>;
export type BackupFinalizeResponse = Promise<void>;
export type BackupCancelResponse = void;
export type BackupRestoreResponse = Promise<void>;

export function registerBackupIpc() {
  ipcMain.handle("backup:status", async (e): BackupStatusResponse => {
    guard(e);
    return { hasBrk: !!(await loadBrk()) };
  });

  ipcMain.handle(
    "backup:prepare",
    async (e, userId: string, keyVersion: number): BackupPrepareResponse => {
      guard(e);
      pendingBrk = (await loadBrk()) ?? rk.generateBrk();
      const key = rk.generateRecoveryKey();
      const wrapped = rk.wrapBrk(pendingBrk, key, userId, keyVersion);
      const recoveryKey = rk.encodeRecoveryKey(key);
      key.fill(0);
      return { recoveryKey, wrapped: wrapped.toString("base64") };
    },
  );

  ipcMain.handle("backup:finalize", async (e): BackupFinalizeResponse => {
    guard(e);
    if (!pendingBrk) throw new Error("Nothing to finalize");
    await saveBrk(pendingBrk);
    pendingBrk.fill(0);
    pendingBrk = null;
  });

  ipcMain.handle("backup:cancel", (e): BackupCancelResponse => {
    guard(e);
    pendingBrk?.fill(0);
    pendingBrk = null;
  });

  ipcMain.handle(
    "backup:restore",
    async (
      e,
      input: string,
      wrappedB64: string,
      userId: string,
      keyVersion: number,
    ): BackupRestoreResponse => {
      guard(e);
      const key = rk.decodeRecoveryKey(input);
      try {
        const brk = rk.unwrapBrk(
          Buffer.from(wrappedB64, "base64"),
          key,
          userId,
          keyVersion,
        );
        await saveBrk(brk);
        brk.fill(0);
      } catch {
        throw new Error("Wrong recovery key"); // don't leak crypto details
      } finally {
        key.fill(0);
      }
    },
  );
}
