<script setup lang="ts">
import { computed } from 'vue'
import { NUMBER_KEYS, applyNumberKey, applyIdCardKey, type NumberKey } from '@shwkj/shw-mui-core'
import ShwButton from '../button/Button.vue'
import ShwPopup from '../popup/Popup.vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  type?: 'number' | 'idcard'
  show?: boolean
  overlay?: boolean
  closeOnClickOverlay?: boolean
  value?: string
  title?: string
  description?: string
  placeholder?: string
  errorMessage?: string
  maxIntegerLength?: number
  decimalLength?: number
  allowNegative?: boolean
  cancelText?: string
  confirmText?: string
  closeText?: string
  zIndex?: number
  customStyle?: string
}>(), {
  type: 'number', show: false, overlay: true, closeOnClickOverlay: true, value: '', title: '', description: '', placeholder: '请输入', errorMessage: '',
  maxIntegerLength: 9, decimalLength: 2, allowNegative: false,
  cancelText: '取消', confirmText: '确认', closeText: '收起', zIndex: 100, customStyle: '',
})
const emit = defineEmits<{ input: [value: string]; cancel: []; confirm: []; close: [] }>()
const showDecimal = computed(() => !Number.isFinite(props.decimalLength) || Math.floor(props.decimalLength) > 0)
const keys = computed(() => NUMBER_KEYS.map(key => key === '.' ? props.type === 'idcard' ? 'X' : !showDecimal.value && props.allowNegative ? '-' : key : key))
function onKey(key: NumberKey) {
  if (!props.show) return
  if (props.type !== 'idcard' && key === '-' && (showDecimal.value || !props.allowNegative)) return
  const next = props.type === 'idcard' ? applyIdCardKey(props.value, key) : applyNumberKey(props.value, key, props.maxIntegerLength, props.decimalLength)
  if (next !== props.value) emit('input', next)
}
function onCancel() { if (props.show) emit('cancel') }
function onConfirm() { if (props.show) emit('confirm') }
function onClose() { if (props.show) emit('close') }
function onClickOverlay() { if (props.overlay && props.closeOnClickOverlay) onClose() }
</script>

<template>
  <ShwPopup :show="show" position="bottom" round safe-area-inset-bottom :overlay="overlay" :lock-scroll="overlay"
    :close-on-click-overlay="false" @click-overlay="onClickOverlay"
    :z-index="zIndex" :custom-style="`box-shadow: var(--shw-number-keyboard-shadow, var(--shw-shadow-elevated)); ${customStyle}`">
    <div v-bind="$attrs" class="shw-number-keyboard">
      <div class="shw-number-keyboard__head">
        <div class="shw-number-keyboard__heading">
          <span v-if="title" class="shw-number-keyboard__title">{{ title }}</span>
          <span v-if="description" class="shw-number-keyboard__description">{{ description }}</span>
        </div>
        <ShwButton class="shw-number-keyboard__close" size="small" plain :text="closeText" @click="onClose" />
      </div>
      <div :class="['shw-number-keyboard__display', { 'shw-number-keyboard__display--error': errorMessage }]" :aria-invalid="!!errorMessage">
        <span :class="['shw-number-keyboard__value', { 'shw-number-keyboard__value--placeholder': !value }]">{{ value || placeholder }}</span>
        <span v-if="errorMessage" class="shw-number-keyboard__error" role="alert">{{ errorMessage }}</span>
      </div>
      <div class="shw-number-keyboard__keys">
        <div v-for="key in keys" :key="key" class="shw-number-keyboard__key-cell">
          <ShwButton v-if="key !== '.' || showDecimal"
            :class="['shw-number-keyboard__key', { 'shw-number-keyboard__key--function': key === 'delete' }]"
            :text="key === 'delete' ? '退格' : key" :icon="key === 'delete' ? 'arrow-left' : ''" @click="onKey(key)" />
        </div>
      </div>
      <div class="shw-number-keyboard__footer">
        <slot name="footer">
          <div class="shw-number-keyboard__actions">
            <ShwButton block plain type="primary" :text="cancelText" @click="onCancel" />
            <ShwButton block type="primary" :text="confirmText" @click="onConfirm" />
          </div>
        </slot>
      </div>
    </div>
  </ShwPopup>
</template>

<style>
.shw-number-keyboard { padding: var(--shw-number-keyboard-padding, var(--shw-space-md)); }
.shw-number-keyboard__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--shw-space-sm); }
.shw-number-keyboard__heading { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.shw-number-keyboard__title { overflow: hidden; color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-bold); white-space: nowrap; text-overflow: ellipsis; }
.shw-number-keyboard__description { margin-top: var(--shw-space-xxs); color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); }
.shw-number-keyboard__close { flex: none; }
.shw-number-keyboard__display { display: flex; flex-direction: column; margin: var(--shw-space-sm) 0; padding: var(--shw-space-sm) var(--shw-space-md); border: 1px solid var(--shw-primary); border-radius: var(--shw-radius); background: var(--shw-surface); }
.shw-number-keyboard__display--error { border-color: var(--shw-error); }
.shw-number-keyboard__value { min-height: var(--shw-control-height-xs); color: var(--shw-text-primary); font-size: var(--shw-font-size-xxl); font-weight: var(--shw-font-weight-bold); line-height: 1.4; overflow-wrap: anywhere; }
.shw-number-keyboard__value--placeholder { color: var(--shw-text-disabled); font-weight: var(--shw-font-weight-regular); }
.shw-number-keyboard__error { margin-top: var(--shw-space-xxs); color: var(--shw-error); font-size: var(--shw-font-size-sm); }
.shw-number-keyboard__keys { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--shw-number-keyboard-gap, var(--shw-space-sm)); }
.shw-number-keyboard__key-cell { min-width: 0; min-height: var(--shw-number-keyboard-key-height, var(--shw-control-height-lg)); }
.shw-number-keyboard__key { width: 100%; height: var(--shw-number-keyboard-key-height, var(--shw-control-height-lg)); padding: 0; font-size: var(--shw-number-keyboard-key-font-size, var(--shw-font-size-xxl)); }
.shw-number-keyboard__key--function { font-size: var(--shw-font-size-lg); }
.shw-number-keyboard__footer { margin-top: var(--shw-space-sm); }
.shw-number-keyboard__actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--shw-number-keyboard-gap, var(--shw-space-sm)); }
</style>
