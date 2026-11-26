<script setup lang="ts">
import { computed, useSlots } from 'vue'

const props = withDefaults(
  defineProps<{ content?: number | string; dot?: boolean; max?: number; showZero?: boolean; color?: string }>(),
  { content: '', dot: false, showZero: true, color: '' },
)
const slots = useSlots()
const text = computed(() => {
  const c = props.content
  if (typeof c === 'number' && props.max !== undefined && c > props.max) return `${props.max}+`
  return String(c)
})
const visible = computed(() => props.dot || (props.content !== '' && props.content !== null && !(Number(props.content) === 0 && props.content !== '' && !props.showZero)))
</script>

<template>
  <span v-if="slots.default" class="shw-badge__wrapper">
    <slot />
    <span v-if="visible" :class="['shw-badge', 'shw-badge--fixed', { 'shw-badge--dot': dot }]" :style="color ? { background: color } : undefined">{{ dot ? '' : text }}</span>
  </span>
  <span v-else-if="visible" :class="['shw-badge', { 'shw-badge--dot': dot }]" :style="color ? { background: color } : undefined">{{ dot ? '' : text }}</span>
</template>

<style>
.shw-badge__wrapper { position: relative; display: inline-block; }
.shw-badge {
  display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  min-width: calc(var(--shw-font-size-xs) * 1.6); height: calc(var(--shw-font-size-xs) * 1.6); padding: 0 var(--shw-space-xxs);
  border-radius: var(--shw-radius-round); background: var(--shw-error); color: var(--shw-text-on-error);
  font-size: var(--shw-font-size-xs); line-height: 1; font-weight: var(--shw-font-weight-medium); white-space: nowrap;
}
.shw-badge--dot { min-width: 0; width: var(--shw-space-sm); height: var(--shw-space-sm); padding: 0; }
.shw-badge--fixed { position: absolute; top: 0; right: 0; transform: translate(50%, -50%); }
</style>
