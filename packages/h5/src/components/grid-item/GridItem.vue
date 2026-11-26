<script setup lang="ts">
import { computed, inject } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import ShwBadge from '../badge/Badge.vue'
import { GRID_KEY } from '../grid/context'
const props = withDefaults(defineProps<{ name?: string | number; icon?: string; image?: string; text?: string; value?: string | number; badge?: string | number; dot?: boolean }>(), { name: '', icon: '', image: '', text: '', value: '', badge: '', dot: false })
const emit = defineEmits<{ click: [name: string | number] }>()
const group = inject(GRID_KEY, null)
const config = computed(() => group?.value ?? { border: true, square: false, clickable: false })
function click() { if (config.value.clickable) emit('click', props.name) }
</script>
<template>
 <div :class="['shw-grid-item', { 'shw-grid-item--border': config.border, 'shw-grid-item--square': config.square, 'shw-grid-item--clickable': config.clickable }]" :role="config.clickable ? 'button' : undefined" :tabindex="config.clickable ? 0 : undefined" @click="click" @keydown.enter.prevent="click" @keydown.space.prevent="click">
  <div class="shw-grid-item__body">
   <ShwBadge :content="badge" :dot="dot" :show-zero="false"><slot name="icon"><img v-if="image" :src="image" class="shw-grid-item__image" alt="" /><ShwIcon v-else-if="icon" :name="icon" class="shw-grid-item__icon" /></slot><div v-if="value !== ''" class="shw-grid-item__value">{{ value }}</div></ShwBadge>
   <div v-if="text" class="shw-grid-item__text">{{ text }}</div><slot />
  </div>
 </div>
</template>
<style>
.shw-grid-item { position: relative; box-sizing: border-box; width: var(--shw-grid-item-width, 100%); min-width: 0; background: var(--shw-surface); }
.shw-grid-item--border { border: 1px solid var(--shw-divider); }
.shw-grid-item__body { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--shw-space-sm); padding: var(--shw-space-lg) var(--shw-space-sm); box-sizing: border-box; }
.shw-grid-item--square::before { content: ''; display: block; padding-top: 100%; }
.shw-grid-item--square .shw-grid-item__body { position: absolute; top: 0; right: 0; bottom: 0; left: 0; }
.shw-grid-item__icon { color: var(--shw-primary); font-size: var(--shw-font-size-xxl); }
.shw-grid-item__image { width: var(--shw-control-height-md); height: var(--shw-control-height-md); object-fit: contain; }
.shw-grid-item__value { color: var(--shw-text-primary); font-size: var(--shw-font-size-xxl); font-weight: var(--shw-font-weight-bold); }
.shw-grid-item__text { color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); text-align: center; overflow-wrap: anywhere; }
.shw-grid-item--clickable { cursor: pointer; }
.shw-grid-item--clickable:active { background: var(--shw-bg-tertiary); }
</style>
