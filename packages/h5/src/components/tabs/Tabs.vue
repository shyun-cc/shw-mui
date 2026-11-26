<script setup lang="ts">

import { computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import ShwBadge from '../badge/Badge.vue'
export interface TabItem { title: string; name?: string | number; disabled?: boolean; badge?: string | number }
export type TabsType = 'line' | 'card' | 'chip'
const props = withDefaults(defineProps<{ items?: TabItem[]; modelValue?: string | number; type?: TabsType; sticky?: boolean; scrollable?: boolean; indicatorWidth?: 'item' | 'text' | number; indicatorGap?: number }>(), { items: () => [], modelValue: 0, type: 'line', sticky: false, scrollable: false, indicatorWidth: 'item', indicatorGap: -1 })
const emit = defineEmits<{ 'update:modelValue': [value: string | number]; change: [value: string | number] }>()
const track = ref<HTMLElement>(), scroll = ref<HTMLElement>(), indicator = ref<Record<string, string>>({ width: '0px', transform: 'translateX(0px)' })
const index = computed(() => props.items.findIndex((item, i) => (item.name ?? i) === props.modelValue))
const canScroll = computed(() => props.scrollable || props.type === 'chip')
let observer: ResizeObserver | undefined
function measure() {
  const el = track.value?.children[index.value] as HTMLElement | undefined
  if (!el || index.value < 0) { indicator.value = { width: '0px', transform: 'translateX(0px)' }; return }
  const label = el.querySelector<HTMLElement>('.shw-tabs__label')
  const itemRect = el.getBoundingClientRect(), trackRect = track.value!.getBoundingClientRect()
  const labelRect = label?.getBoundingClientRect()
  let width = itemRect.width, left = itemRect.left - trackRect.left
  const style: Record<string, string> = {}
  if (props.type === 'line' && labelRect) {
    const requested = props.indicatorWidth === 'text' ? labelRect.width : props.indicatorWidth
    if (typeof requested === 'number' && Number.isFinite(requested) && requested >= 0) {
      width = Math.min(requested, itemRect.width)
      left = Math.max(itemRect.left - trackRect.left, Math.min(labelRect.left - trackRect.left + (labelRect.width - width) / 2, itemRect.right - trackRect.left - width))
    }
    if (Number.isFinite(props.indicatorGap) && props.indicatorGap >= 0) {
      style.top = labelRect.bottom - trackRect.top + props.indicatorGap + 'px'
      style.bottom = 'auto'
    }
  }
  indicator.value = { ...style, width: width + 'px', transform: 'translateX(' + left + 'px)' }
  if (canScroll.value && scroll.value) {
    const view = scroll.value
    if (el.offsetLeft < view.scrollLeft) view.scrollLeft = el.offsetLeft
    else if (el.offsetLeft + el.offsetWidth > view.scrollLeft + view.clientWidth) view.scrollLeft = el.offsetLeft + el.offsetWidth - view.clientWidth
  }
}
function observeSizes() {
  observer?.disconnect()
  if (track.value) {
    observer?.observe(track.value)
    track.value.querySelectorAll('.shw-tabs__item, .shw-tabs__label').forEach(el => observer?.observe(el))
  }
  measure()
}
watch(() => [props.items, props.modelValue, props.type, props.scrollable, props.indicatorWidth, props.indicatorGap], () => nextTick(observeSizes), { deep: true, flush: 'post' })
onMounted(() => { measure(); window.addEventListener('resize', measure); if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(measure); observeSizes() } })
onBeforeUnmount(() => { observer?.disconnect(); window.removeEventListener('resize', measure) })
function select(i: number) { const item = props.items[i]; if (!item || item.disabled || i === index.value) return; const value = item.name ?? i; emit('update:modelValue', value); emit('change', value) }
function keydown(e: KeyboardEvent, i: number) {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  e.preventDefault()
  for (let step = 1; step <= props.items.length; step++) {
    const next = (i + (e.key === 'ArrowRight' ? step : -step) + props.items.length) % props.items.length
    if (!props.items[next]?.disabled) { select(next); (track.value?.children[next] as HTMLElement)?.focus(); break }
  }
}

</script>

<template>
<div :class="['shw-tabs', 'shw-tabs--' + type, { 'shw-tabs--sticky': sticky, 'shw-tabs--scrollable': canScroll }]"><div ref="scroll" class="shw-tabs__scroll"><div ref="track" class="shw-tabs__track" role="tablist"><button v-for="(item, i) in items" :key="item.name ?? i" type="button" role="tab" :aria-selected="i === index" :disabled="item.disabled" :class="['shw-tabs__item', { 'shw-tabs__item--active': i === index, 'shw-tabs__item--disabled': item.disabled }]" @click="select(i)" @keydown="keydown($event, i)"><span class="shw-tabs__label">{{ item.title }}</span><ShwBadge v-if="item.badge !== undefined" :content="item.badge" /></button><div v-if="type !== 'chip' && index >= 0" class="shw-tabs__indicator" :style="indicator" /></div></div></div>
</template>

<style>

.shw-tabs { background: var(--shw-tabs-bg, var(--shw-surface)); color: var(--shw-tabs-color, var(--shw-text-secondary)); }
.shw-tabs--sticky { position: sticky; top: var(--shw-tabs-sticky-top, 0); z-index: 10; }
.shw-tabs__scroll { overflow-x: auto; width: 100%; }
.shw-tabs__track { position: relative; display: flex; min-width: 100%; box-sizing: border-box; }
.shw-tabs__item { position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; gap: var(--shw-space-xs); flex: 1; box-sizing: border-box; white-space: nowrap; border: 0; margin: 0; background: transparent; color: inherit; font: inherit; font-size: var(--shw-font-size-md); padding: var(--shw-space-md) var(--shw-space-lg); cursor: pointer; }
.shw-tabs--scrollable .shw-tabs__track { width: max-content; }
.shw-tabs--scrollable .shw-tabs__item { flex: none; }
.shw-tabs__item--active { color: var(--shw-tabs-active-color, var(--shw-primary)); font-weight: var(--shw-font-weight-medium); }
.shw-tabs__item--disabled { color: var(--shw-text-disabled); cursor: default; }
.shw-tabs__indicator { position: absolute; left: 0; bottom: 0; height: var(--shw-tabs-indicator-height, var(--shw-space-xxs)); background: var(--shw-primary); border-radius: var(--shw-radius-round); pointer-events: none; transition: transform var(--shw-tabs-transition, 0.25s), width var(--shw-tabs-transition, 0.25s); }
.shw-tabs--card { border-radius: var(--shw-radius-round); background: var(--shw-bg-secondary); padding: var(--shw-space-xxs); }
.shw-tabs--card .shw-tabs__indicator { top: 0; bottom: 0; height: auto; background: var(--shw-surface); box-shadow: var(--shw-shadow); }
.shw-tabs--chip .shw-tabs__track { gap: var(--shw-space-sm); }
.shw-tabs--chip .shw-tabs__item { flex: none; border: 1px solid var(--shw-border); border-radius: var(--shw-radius-round); padding: var(--shw-space-xs) var(--shw-space-md); }
.shw-tabs--chip .shw-tabs__item--active { background: var(--shw-primary-light); border-color: var(--shw-primary-border); }

</style>
