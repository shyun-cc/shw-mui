<script setup lang="ts">

import { computed } from 'vue'
import ShwIcon from '../icon/Icon.vue'
export type StepStatus = 'wait' | 'process' | 'finish' | 'error'
export interface StepItem { title: string; description?: string; time?: string; status?: StepStatus; icon?: string }
const props = withDefaults(defineProps<{ items?: StepItem[]; active?: number; direction?: 'horizontal' | 'vertical'; iconIndex?: number }>(), { items: () => [], active: 0, direction: 'horizontal', iconIndex: -1 })
const display = computed(() => props.items.map((item, index) => { const status = item.status ?? (index < props.active ? 'finish' : index === props.active ? 'process' : 'wait'); return { ...item, status, icon: item.icon ?? (status === 'finish' ? 'check' : status === 'error' ? 'close' : '') } }))

</script>

<template>
<div :class="['shw-steps', 'shw-steps--' + direction]"><div v-for="(item, index) in display" :key="index" :class="['shw-steps__item', 'shw-steps__item--' + item.status]"><div v-if="index < display.length - 1" class="shw-steps__line" /><div class="shw-steps__mark"><slot v-if="index === (iconIndex < 0 ? active : iconIndex) && $slots.icon" name="icon" :item="item" :index="index" :status="item.status" /><ShwIcon v-else-if="item.icon" :name="item.icon" /><span v-else>{{ index + 1 }}</span></div><div class="shw-steps__body"><div class="shw-steps__title">{{ item.title }}</div><div v-if="item.description" class="shw-steps__description">{{ item.description }}</div><div v-if="item.time" class="shw-steps__time">{{ item.time }}</div></div></div></div>
</template>

<style>

.shw-steps { --shw-step-size: var(--shw-steps-size, var(--shw-control-height-sm)); display: flex; color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); }
.shw-steps__item { flex: 1; min-width: 0; position: relative; text-align: center; }
.shw-steps__line { position: absolute; top: calc(var(--shw-step-size) / 2); left: calc(50% + var(--shw-step-size) / 2); right: calc(-50% + var(--shw-step-size) / 2); border-top: 1px solid var(--shw-border); }
.shw-steps__mark { position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: var(--shw-step-size); height: var(--shw-step-size); margin: 0 auto; border: 1px solid var(--shw-border); border-radius: var(--shw-radius-round); background: var(--shw-surface); font-size: var(--shw-font-size-sm); }
.shw-steps__body { padding: var(--shw-space-sm); overflow-wrap: anywhere; }
.shw-steps__description, .shw-steps__time { margin-top: var(--shw-space-xs); font-size: var(--shw-font-size-sm); color: var(--shw-text-hint); }
.shw-steps__item--finish .shw-steps__mark, .shw-steps__item--process .shw-steps__mark { border-color: var(--shw-steps-active-color, var(--shw-primary)); color: var(--shw-steps-active-color, var(--shw-primary)); }
.shw-steps__item--process .shw-steps__mark { background: var(--shw-steps-active-color, var(--shw-primary)); color: var(--shw-text-on-primary); }
.shw-steps__item--process .shw-steps__title { color: var(--shw-steps-active-color, var(--shw-primary)); font-weight: var(--shw-font-weight-medium); }
.shw-steps__item--finish .shw-steps__line { border-color: var(--shw-steps-active-color, var(--shw-primary)); }
.shw-steps__item--error .shw-steps__mark, .shw-steps__item--error .shw-steps__title { color: var(--shw-steps-error-color, var(--shw-error)); border-color: var(--shw-steps-error-color, var(--shw-error)); }
.shw-steps--vertical { flex-direction: column; }
.shw-steps--vertical .shw-steps__item { display: flex; align-items: flex-start; text-align: left; padding-bottom: var(--shw-steps-gap, var(--shw-space-lg)); }
.shw-steps--vertical .shw-steps__mark { flex: none; margin: 0; }
.shw-steps--vertical .shw-steps__line { top: var(--shw-step-size); bottom: 0; left: calc(var(--shw-step-size) / 2); right: auto; border-top: 0; border-left: 1px solid var(--shw-border); }
.shw-steps--vertical .shw-steps__body { padding: var(--shw-space-xxs) 0 0 var(--shw-space-md); }

</style>
