<template>
  <div>
    <pre>{{ config }}</pre>
  </div>
</template>

<script setup lang="ts">
import { ApplicationConfig } from "@/models/application-config.model";
import { onMounted, ref } from "vue";
import { useAppConfigStore } from "@/stores/app-config";

const appConfigStore = useAppConfigStore();

const config = ref<ApplicationConfig | undefined>(undefined);

onMounted(async () => {
  config.value = await appConfigStore.getFullConfig();
});
</script>
