<script setup lang="ts">
withDefaults(defineProps<{ status?: 'done' | 'active' | 'pending'; time?: string; dotColor?: string }>(), { status: 'pending', time: '', dotColor: '' })
</script>
<template>
 <div :class="['shw-timeline-item', `shw-timeline-item--${status}`]" role="listitem">
  <div class="shw-timeline-item__line" /><div class="shw-timeline-item__dot" :style="dotColor ? { background: dotColor } : undefined" />
  <div v-if="time" class="shw-timeline-item__time">{{ time }}</div><div class="shw-timeline-item__content"><slot /></div>
 </div>
</template>
<style>
.shw-timeline-item { position: relative; padding: 0 0 var(--shw-space-xl) var(--shw-space-xl); color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-timeline-item__dot { position: absolute; left: 0; top: var(--shw-space-xs); width: var(--shw-space-sm); height: var(--shw-space-sm); border-radius: var(--shw-radius-round); background: var(--shw-border); }
.shw-timeline-item--done .shw-timeline-item__dot { background: var(--shw-success); }
.shw-timeline-item--active .shw-timeline-item__dot { background: var(--shw-primary); }
.shw-timeline-item__line { position: absolute; left: var(--shw-space); top: var(--shw-space-sm); bottom: 0; width: 1px; background: var(--shw-divider); }
.shw-timeline-item:last-child .shw-timeline-item__line { display: none; }
.shw-timeline-item__time { margin-bottom: var(--shw-space-xs); color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); }
.shw-timeline-item__content { overflow-wrap: anywhere; }
</style>
