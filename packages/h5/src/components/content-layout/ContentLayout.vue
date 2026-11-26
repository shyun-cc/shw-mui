<script setup lang="ts">
const props = withDefaults(defineProps<{ bodyScrollY?: boolean; lowerThreshold?: number }>(), { bodyScrollY: true, lowerThreshold: 50 })
const emit = defineEmits<{ scrolltolower: [] }>()
let fired = false
function onScroll(e: Event) {
  const el = e.target as HTMLElement
  const near = el.scrollHeight - el.scrollTop - el.clientHeight <= props.lowerThreshold
  if (near && !fired) emit('scrolltolower')
  fired = near
}
</script>

<template>
  <div class="shw-content-layout">
    <div v-if="$slots.header" class="shw-content-layout__header"><slot name="header" /></div>
    <div :class="['shw-content-layout__body', { 'shw-content-layout__body--scroll': bodyScrollY }]" @scroll="onScroll"><slot /></div>
    <div v-if="$slots.footer" class="shw-content-layout__footer"><slot name="footer" /></div>
  </div>
</template>

<style>
.shw-content-layout { display: flex; flex: 1; flex-direction: column; min-height: 0; height: 100%; }
.shw-content-layout__header, .shw-content-layout__footer { flex: none; }
.shw-content-layout__body { flex: 1; min-height: 0; }
.shw-content-layout__body--scroll { overflow-y: auto; -webkit-overflow-scrolling: touch; }
</style>
