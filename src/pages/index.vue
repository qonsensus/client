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
import { useAppConfigStore } from '@/stores/app-config';

const router = useRouter();
const appConfigStore = useAppConfigStore();

onMounted(async () => {
  const instance = await appConfigStore.getDefaultInstance();
  if (!instance) {
    await router.push('/settings/instance/add');
    return;
  }
  router.push('/home/friends');
});
</script>
