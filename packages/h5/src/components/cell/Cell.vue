<script setup lang="ts">

import ShwIcon from '../icon/Icon.vue'
import { showToast } from '../feedback'
import { addUnit } from '../../utils/unit'
const props = withDefaults(defineProps<{ name?: string | number; title?: string; value?: string; label?: string; icon?: string; isLink?: boolean; copyable?: boolean; border?: boolean; titleWidth?: number | string }>(), { name: '', title: '', value: '', label: '', icon: '', isLink: false, copyable: false, border: true, titleWidth: '' })
const emit = defineEmits<{ click: [event: MouseEvent | KeyboardEvent, name: string | number]; copy: [value: string]; 'copy-error': [error: unknown] }>()
async function copy(value: string) {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value)
    else {
      const input = document.createElement('textarea')
      input.value = value; input.style.position = 'fixed'; input.style.opacity = '0'
      document.body.appendChild(input); input.select()
      try { if (!document.execCommand('copy')) throw new Error('Clipboard unavailable') }
      finally { input.remove() }
    }
    showToast({ title: '已复制' }); emit('copy', value)
  } catch (error) { showToast({ title: '复制失败' }); emit('copy-error', error) }
}

</script>

<template>

<div :class="['shw-cell', { 'shw-cell--link': isLink, 'shw-cell--border': border }]" :role="isLink ? 'button' : undefined" :tabindex="isLink ? 0 : undefined" @click="emit('click', $event, props.name)" @keydown.enter.self="emit('click', $event, props.name)">
  <slot name="icon"><ShwIcon v-if="icon" :name="icon" /></slot>
  <div :class="['shw-cell__title', { 'shw-cell__title--fixed': titleWidth !== '' }]" :style="{ width: addUnit(titleWidth) }"><slot name="title">{{ title }}</slot><div v-if="label" class="shw-cell__label">{{ label }}</div></div>
  <div class="shw-cell__value"><button v-if="copyable" type="button" class="shw-cell__copy" :aria-label="'复制 ' + value" @click.stop="copy(value)"><slot name="value">{{ value }}</slot></button><slot v-else name="value">{{ value }}</slot></div>
  <span class="shw-cell__arrow"><slot name="right-icon"><ShwIcon v-if="isLink" name="arrow-right" /></slot></span>
</div>

</template>

<style>

.shw-cell { display: flex; align-items: center; position: relative; gap: var(--shw-space-sm); padding: var(--shw-cell-padding, var(--shw-space-md) var(--shw-space-lg)); background: var(--shw-cell-bg, var(--shw-surface)); color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-cell--link { cursor: pointer; }
.shw-cell--border::after { content: ''; position: absolute; left: var(--shw-space-lg); right: 0; bottom: 0; border-bottom: 1px solid var(--shw-divider); transform: scaleY(0.5); }
.shw-cell__title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.shw-cell__title--fixed { flex: none; }
.shw-cell__label { color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); margin-top: var(--shw-space-xxs); }
.shw-cell__value { flex: 1; min-width: 0; text-align: right; overflow-wrap: anywhere; color: var(--shw-cell-value-color, var(--shw-text-secondary)); }
.shw-cell__copy { border: 0; padding: 0; margin: 0; font: inherit; color: inherit; background: transparent; cursor: pointer; max-width: 100%; line-height: inherit; }
.shw-cell__arrow { color: var(--shw-text-hint); flex: none; }

</style>
