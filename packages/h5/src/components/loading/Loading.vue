<script setup lang="ts">
import { computed } from 'vue'
import { addUnit } from '../../utils/unit'

const props = withDefaults(
  defineProps<{
    type?: 'circular' | 'spinner'
    size?: number | string
    color?: string
    vertical?: boolean
    textSize?: number | string
    textColor?: string
  }>(),
  { type: 'circular', size: '', color: '', vertical: false, textSize: '', textColor: '' },
)
const iconStyle = computed(() => {
  const s = addUnit(props.size)
  return { width: s, height: s, color: props.color || undefined }
})
const textStyle = computed(() => ({
  fontSize: addUnit(props.textSize),
  color: props.textColor || props.color || undefined,
}))
</script>

<template>
  <div :class="['shw-loading', { 'shw-loading--vertical': vertical }]">
    <span :class="['shw-loading__icon', `shw-loading__icon--${type}`]" :style="iconStyle">
      <template v-if="type === 'spinner'"><i v-for="n in 12" :key="n" class="shw-loading__dot" /></template>
      <svg v-else class="shw-loading__circular" viewBox="25 25 50 50"><circle cx="50" cy="50" r="20" fill="none" /></svg>
    </span>
    <span v-if="$slots.default" class="shw-loading__text" :style="textStyle"><slot /></span>
  </div>
</template>

<style>
.shw-loading { display: inline-flex; align-items: center; color: var(--shw-text-hint); }
.shw-loading--vertical { flex-direction: column; }
.shw-loading__icon { position: relative; display: inline-block; width: var(--shw-loading-size); height: var(--shw-loading-size); color: inherit; }
.shw-loading__icon--circular { animation: shw-rotate 1s linear infinite; }
.shw-loading__circular { display: block; width: 100%; height: 100%; }
.shw-loading__circular circle { stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 90 150; }
.shw-loading__icon--spinner { animation: shw-rotate 0.8s steps(12) infinite; }
.shw-loading__dot { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
.shw-loading__dot::before { content: ''; display: block; width: 8%; height: 25%; margin: 0 auto; border-radius: var(--shw-radius-round); background: currentColor; }
.shw-loading__dot:nth-child(1) { transform: rotate(30deg); opacity: 1; }
.shw-loading__dot:nth-child(2) { transform: rotate(60deg); opacity: 0.94; }
.shw-loading__dot:nth-child(3) { transform: rotate(90deg); opacity: 0.88; }
.shw-loading__dot:nth-child(4) { transform: rotate(120deg); opacity: 0.8; }
.shw-loading__dot:nth-child(5) { transform: rotate(150deg); opacity: 0.72; }
.shw-loading__dot:nth-child(6) { transform: rotate(180deg); opacity: 0.64; }
.shw-loading__dot:nth-child(7) { transform: rotate(210deg); opacity: 0.56; }
.shw-loading__dot:nth-child(8) { transform: rotate(240deg); opacity: 0.48; }
.shw-loading__dot:nth-child(9) { transform: rotate(270deg); opacity: 0.4; }
.shw-loading__dot:nth-child(10) { transform: rotate(300deg); opacity: 0.32; }
.shw-loading__dot:nth-child(11) { transform: rotate(330deg); opacity: 0.24; }
.shw-loading__dot:nth-child(12) { transform: rotate(360deg); opacity: 0.16; }
.shw-loading__text { margin-left: var(--shw-space-sm); font-size: var(--shw-font-size-md); color: inherit; }
.shw-loading--vertical .shw-loading__text { margin: var(--shw-space-sm) 0 0; }
@keyframes shw-rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
</style>
