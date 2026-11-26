<script setup lang="ts">
import ShwLoading from '../loading/Loading.vue'
withDefaults(defineProps<{ message?: string }>(), { message: '' })
</script>

<template>
  <div class="shw-status-view"><ShwLoading vertical>{{ message }}</ShwLoading></div>
</template>

<style>
.shw-status-view { display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; min-height: 100%; padding: var(--shw-space-xl) var(--shw-space-lg); text-align: center; }
.shw-status-view__icon { font-size: calc(var(--shw-font-size-xxl) * 2); color: var(--shw-text-hint); }
.shw-status-view__icon--error { color: var(--shw-error); }
.shw-status-view__text { margin-top: var(--shw-space-md); color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); }
.shw-status-view__extra { margin-top: var(--shw-space-lg); }
</style>
