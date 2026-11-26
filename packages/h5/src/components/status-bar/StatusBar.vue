<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ height?: number }>()
const style = computed(() => (props.height !== undefined && props.height !== null ? { height: `${props.height}px` } : undefined))
</script>

<template><div class="shw-status-bar" :style="style" /></template>

<style>
.shw-status-bar { height: env(safe-area-inset-top); background: var(--shw-nav-bar-bg, var(--shw-primary)); }
</style>
