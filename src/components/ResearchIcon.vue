<template>
  <component :is="lookOf(id).icon" />
</template>

<script setup lang="ts">
// A research area's icon, by its id in src/content/research.md.
import { lookOf } from './researchLooks';

defineProps<{ id: string }>();
</script>
