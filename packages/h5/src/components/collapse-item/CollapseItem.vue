<script setup lang="ts">
import { computed, inject, useId } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import { COLLAPSE_KEY } from '../collapse/context'
const props = withDefaults(defineProps<{ name: string | number; title?: string; value?: string; disabled?: boolean }>(), { title: '', value: '', disabled: false })
const emit = defineEmits<{ change: [expanded: boolean] }>()
const group = inject(COLLAPSE_KEY, null), id = useId()
const expanded = computed(() => !!group?.values.value.includes(props.name))
function toggle() { if (props.disabled || !group) return; const next = !expanded.value; group.toggle(props.name); emit('change', next) }
</script>
<template>
 <div :class="['shw-collapse-item', { 'shw-collapse-item--open': expanded, 'shw-collapse-item--disabled': disabled }]">
  <div class="shw-collapse-item__header" role="button" :tabindex="disabled ? -1 : 0" :aria-expanded="expanded" :aria-disabled="disabled" :aria-controls="id" @click="toggle" @keydown.enter.self.prevent="toggle" @keydown.space.self.prevent="toggle">
   <div class="shw-collapse-item__title"><slot name="title">{{ title }}</slot></div><div class="shw-collapse-item__extra"><slot name="extra">{{ value }}</slot></div><ShwIcon name="arrow-down" class="shw-collapse-item__arrow" />
  </div>
  <div :id="id" class="shw-collapse-item__body" :inert="!expanded" :aria-hidden="!expanded"><div class="shw-collapse-item__inner"><div class="shw-collapse-item__content"><slot /></div></div></div>
 </div>
</template>
<style>
.shw-collapse-item { position: relative; color: var(--shw-text-primary); }
/* 项间分割线左右缩进，不顶到容器两边；最后一项不画（#315） */
.shw-collapse-item::after { content: ''; position: absolute; right: var(--shw-collapse-item-divider-inset, var(--shw-space-lg)); bottom: 0; left: var(--shw-collapse-item-divider-inset, var(--shw-space-lg)); border-bottom: 1px solid var(--shw-divider); }
.shw-collapse-item:last-child::after { display: none; }
.shw-collapse-item__header { display: flex; align-items: center; gap: var(--shw-space-sm); padding: var(--shw-space-lg); cursor: pointer; }
.shw-collapse-item__title { flex: 1; min-width: 0; font-size: var(--shw-font-size-md); }
.shw-collapse-item__extra { color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
.shw-collapse-item__arrow { color: var(--shw-text-hint); transition: transform var(--shw-collapse-duration, 0.2s); }
.shw-collapse-item--open .shw-collapse-item__arrow { transform: rotate(180deg); }
.shw-collapse-item__body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--shw-collapse-duration, 0.2s); }
.shw-collapse-item--open .shw-collapse-item__body { grid-template-rows: 1fr; }
.shw-collapse-item__inner { min-height: 0; overflow: hidden; }
.shw-collapse-item__content { padding: 0 var(--shw-space-lg) var(--shw-space-lg); color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); }
.shw-collapse-item--disabled .shw-collapse-item__header { color: var(--shw-text-disabled); cursor: default; }
@media (prefers-reduced-motion: reduce) { .shw-collapse-item__body, .shw-collapse-item__arrow { transition: none; } }
</style>
