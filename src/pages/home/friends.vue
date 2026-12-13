<template>
  <div>
    <Button @click="router.push('/register')">Register</Button>
  </div>
</template>

<script setup lang="ts">
import { ApplicationConfig } from "@/models/application-config.model";
import { onMounted, ref } from "vue";
import { useAppConfigStore } from "@/stores/app-config";
import { Button } from "@/components/ui/button";
import { useRouter } from "vue-router";

const router = useRouter();
const appConfigStore = useAppConfigStore();

const config = ref<ApplicationConfig | undefined>(undefined);

onMounted(async () => {
  config.value = await appConfigStore.getFullConfig();
});
</script>
