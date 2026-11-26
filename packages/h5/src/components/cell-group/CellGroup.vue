<script setup lang="ts">
withDefaults(defineProps<{ title?: string; inset?: boolean; border?: boolean }>(), { title: '', inset: false, border: true })
</script>

<template>
<div :class="['shw-cell-group', { 'shw-cell-group--inset': inset, 'shw-cell-group--border': border }]"><div v-if="title" class="shw-cell-group__title">{{ title }}</div><div class="shw-cell-group__body"><slot /></div></div>
</template>

<style>

.shw-cell-group__title { padding: var(--shw-space-md) var(--shw-space-lg) var(--shw-space-xs); color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
.shw-cell-group__body { overflow: hidden; background: var(--shw-surface); }
.shw-cell-group--border .shw-cell-group__body { border-top: 1px solid var(--shw-border); border-bottom: 1px solid var(--shw-border); }
.shw-cell-group--inset { margin: var(--shw-space-md) var(--shw-space-lg); }
.shw-cell-group--inset .shw-cell-group__body { border-radius: var(--shw-cell-group-radius, var(--shw-radius-lg)); }

</style>
