<script setup lang="ts">
import { computed } from 'vue'
import ShwIcon from '../icon/Icon.vue'
export type ResultType = 'success' | 'warning' | 'error' | 'waiting' | 'info'
const props = withDefaults(defineProps<{ type?: ResultType; title?: string; description?: string }>(), { type: 'info', title: '', description: '' })
const icon = computed(() => ({ success: 'success', warning: 'warning', error: 'fail', waiting: 'info', info: 'info' })[props.type])
</script>
<template>
 <div :class="['shw-result', `shw-result--${type}`]" role="status">
  <slot name="icon"><ShwIcon :name="icon" class="shw-result__icon" /></slot>
  <div v-if="title" class="shw-result__title">{{ title }}</div><div v-if="description" class="shw-result__description">{{ description }}</div>
  <slot name="extra" /><slot name="actions" />
 </div>
</template>
<style>
.shw-result { display: flex; flex-direction: column; align-items: center; gap: var(--shw-space-lg); padding: var(--shw-space-xl) var(--shw-space-lg); text-align: center; }
.shw-result__icon { color: var(--shw-info); font-size: calc(var(--shw-font-size-xxl) * 2); }
.shw-result--success .shw-result__icon { color: var(--shw-success); }
.shw-result--warning .shw-result__icon { color: var(--shw-warning); }
.shw-result--error .shw-result__icon { color: var(--shw-error); }
.shw-result__title { color: var(--shw-text-primary); font-size: var(--shw-font-size-xl); font-weight: var(--shw-font-weight-medium); overflow-wrap: anywhere; }
.shw-result__description { color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); overflow-wrap: anywhere; }
</style>
