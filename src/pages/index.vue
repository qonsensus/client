<template>
  <div class="w-full h-full flex flex-col items-center justify-center">
    <Spinner class="size-24" />
    <p>Loading Qonsensus...</p>
  </div>
</template>

<script setup lang="ts">
import { Spinner } from '@/components/ui/spinner';
import { useRouter } from 'vue-router';
import { onMounted } from 'vue';
import { ApplicationConfig } from '@/models/application-config.model';
import { useAppConfigEditor } from '@/services/app-config-editor';

const router = useRouter();

onMounted(async () => {
  const config = (await (window as any).appConfig.get()) as ApplicationConfig;
  const configService = useAppConfigEditor(config);
  const instance = configService.getDefaultInstance();
  if (!instance) {
    await router.push('/settings/instance/add');
    return;
  }
  router.push('/home/friends');
});
</script>
