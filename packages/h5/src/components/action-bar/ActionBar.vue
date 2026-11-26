<script setup lang="ts">
withDefaults(defineProps<{ safeAreaInsetBottom?: boolean }>(), { safeAreaInsetBottom: true })
</script>
<template><div :class="['shw-action-bar', { 'shw-action-bar--safe': safeAreaInsetBottom }]"><div class="shw-action-bar__body"><slot /></div></div></template>
<style>
.shw-action-bar { background: var(--shw-action-bar-bg, var(--shw-surface)); box-shadow: var(--shw-action-bar-shadow, var(--shw-shadow)); }
.shw-action-bar--safe { padding-bottom: env(safe-area-inset-bottom); }
.shw-action-bar__body { display: flex; align-items: center; gap: var(--shw-space-sm); padding: var(--shw-action-bar-padding, var(--shw-space-sm) var(--shw-space-lg)); }
</style>
