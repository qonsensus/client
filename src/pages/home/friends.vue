<script setup lang="ts">
import { useRouter } from "vue-router";
import { Button } from "@/components/ui/button";

const router = useRouter();
</script>

<template>
  <div>
    <Button @click="router.push('/settings/backup-keys')">
      To backup keys setup
    </Button>
  </div>
</template>
