<script setup lang="ts">
import { ref, onBeforeUnmount } from "vue";
import { IpcWindow } from "@/preload";

const props = { userId: "8", keyVersion: 1 };
const step = ref<"idle" | "show" | "confirm" | "done">("idle");
const recoveryKey = ref("");
const confirmInput = ref("");
const error = ref("");

async function start() {
  error.value = "";
  try {
    const { recoveryKey: key, wrapped } = await (
      window as unknown as IpcWindow
    ).backup.prepare(props.userId, props.keyVersion);
    await uploadWrappedBrk(wrapped);
    recoveryKey.value = key;
    step.value = "show";
  } catch (e) {
    (window as unknown as IpcWindow).backup.cancel();
    error.value = (e as Record<string, string>).message;
  }
}

async function confirm() {
  const firstGroup = recoveryKey.value.split("-")[0];
  if (confirmInput.value.trim().toUpperCase() !== firstGroup) {
    error.value = "That does not match. Check what you wrote down.";
    return;
  }
  await (window as unknown as IpcWindow).backup.finalize();
  wipe();
  step.value = "done";
}

function wipe() {
  recoveryKey.value = "";
  confirmInput.value = "";
}
onBeforeUnmount(() => {
  wipe();
  (window as unknown as IpcWindow).backup.cancel();
});

async function uploadWrappedBrk(b64: string) {
  return b64;
}
</script>

<template>
  <div>
    <button v-if="step === 'idle'" @click="start">
      Enable encrypted backup
    </button>

    <section v-else-if="step === 'show'">
      <p>
        Write this down and keep it safe. It is shown only once and cannot be
        recovered.
      </p>
      <code style="user-select: all">{{ recoveryKey }}</code>
      <button @click="step = 'confirm'">I wrote it down</button>
    </section>

    <section v-else-if="step === 'confirm'">
      <p>Enter the first group of your recovery key to confirm.</p>
      <input v-model="confirmInput" autocomplete="off" spellcheck="false" />
      <button @click="confirm">Confirm</button>
    </section>

    <p v-else-if="step === 'done'">Backup enabled.</p>
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>
