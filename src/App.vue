<template>
  <div class="w-full h-screen flex flex-col items-center justify-center">
    <Button variant="default"> Hello from shadcn/vue <ArrowUpIcon /> </Button>
    <pre>{{ appConfig }}</pre>
  </div>
</template>

<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { ArrowUpIcon } from "@lucide/vue";
import { useAppConfigService } from "@/services/app-config.service";
import { inject } from "@vue/runtime-core";
import { ApplicationConfig } from "./models/application-config.model";

const appConfig = inject<ApplicationConfig>("appConfig");

console.log('👋 This message is being logged by "App.vue", included via Vite');
</script>
