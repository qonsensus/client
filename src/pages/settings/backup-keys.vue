<template>
  <div class="w-3/7">
    <Card class="w-full">
      <CardHeader>
        <CardTitle>Recovery Key</CardTitle>
        <CardDescription>
          Qonsensus does not save any of your messages, not even as ciphertext.
          Instead your chat history is backed up incrementally every 24 hours.
          The backups are encrypted with a backup recovery key, which you need
          to generate and keep safe.
        </CardDescription>
      </CardHeader>
      <CardContent v-if="step === 'show'" class="flex flex-col gap-4">
        <div class="w-full flex gap-2">
          <Input v-model="recoveryKey" readonly />
          <Button v-if="recoveryKey === ''" @click="start()"> Generate </Button>
          <Button v-else variant="outline" @click="copyKey()">
            {{ keyCopied ? "Copied" : "Copy" }}
            <ClipboardCopy v-if="!keyCopied" />
            <Check v-else />
          </Button>
        </div>
        <Alert v-if="recoveryKey" variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>
            Make sure to write down, or otherwise save your recovery key!
          </AlertTitle>
          <AlertDescription>
            You will be asked to confirm writing down the backup key in the next
            step.
          </AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter v-if="recoveryKey !== ''">
        <Button class="w-full">Next</Button>
      </CardFooter>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount, computed } from "vue";
import { AlertCircleIcon, Check, ClipboardCopy } from "@lucide/vue";
import { IpcWindow } from "@/preload";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Input } from "@/components/ui/input";
import { useClipboard } from "@vueuse/core";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const { copy } = useClipboard();

const props = { userId: "8", keyVersion: 1 };
const step = ref<"show" | "confirm" | "done">("show");
const recoveryKey = ref("");
const confirmInput = ref("");
const error = ref("");
const keyCopied = ref(false);

async function copyKey() {
  await copy(recoveryKey.value);
  keyCopied.value = true;
}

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
