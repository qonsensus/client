<template>
  <div>
    <pre>{{ config }}</pre>
  </div>
</template>

<script setup lang="ts">
import { ApplicationConfig } from '@/models/application-config.model';
import { onMounted, ref } from 'vue';

const config = ref<ApplicationConfig | undefined>(undefined);

onMounted(async () => {
  config.value = (await (window as any).appConfig.get()) as ApplicationConfig;
});
</script>
