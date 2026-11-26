<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { selectionSheetOptions, selectionSheetValues, selectionSheetResult, type SelectionSheetKey, type SelectionSheetValue, type SelectionSheetOption, type SelectionSheetResult } from '@shwkj/shw-mui-core'
import ShwPopup from '../popup/Popup.vue'
import ShwIcon from '../icon/Icon.vue'

const props = withDefaults(defineProps<{
  show?: boolean; modelValue?: SelectionSheetValue; options?: SelectionSheetOption[]; multiple?: boolean; columns?: 1 | 2
  title?: string; description?: string; disabled?: boolean; resettable?: boolean; cancelText?: string; resetText?: string
  confirmText?: string; emptyText?: string; safeAreaInsetBottom?: boolean; zIndex?: number; customStyle?: string
}>(), {
  show: false, modelValue: null, options: () => [], multiple: false, columns: 1, title: '请选择', description: '',
  disabled: false, resettable: false, cancelText: '取消', resetText: '重置', confirmText: '确认', emptyText: '暂无选项',
  safeAreaInsetBottom: true, zIndex: 100, customStyle: '',
})
const emit = defineEmits<{
  'update:show': [value: boolean]; 'update:modelValue': [value: SelectionSheetValue]; change: [result: SelectionSheetResult]
  cancel: [detail: { reason: 'button' | 'close' | 'overlay' | 'escape' }]; reset: []
}>()
const options = computed(() => selectionSheetOptions(props.options))
const draft = ref<SelectionSheetKey[]>([])
const selected = computed(() => selectionSheetValues(draft.value, props.multiple, options.value))
const visible = ref(false)
const panel = ref<HTMLElement>()
const canConfirm = computed(() => visible.value && !props.disabled && (props.multiple || selected.value.length > 0))
const popupStyle = computed(() => `background: var(--shw-selection-sheet-bg, var(--shw-surface)); max-height: var(--shw-selection-sheet-max-height, 80vh); overflow: hidden; ${props.customStyle}`)
let previousFocus: HTMLElement | null = null
let closeTimer: ReturnType<typeof setTimeout> | undefined
let alive = true
const transitionDuration = 0.3
function focusable() { return panel.value ? Array.from(panel.value.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')) : [] }
async function focusFirst() {
  await nextTick()
  if (!alive || !visible.value) return
  const target = panel.value?.querySelector<HTMLButtonElement>('.shw-selection-sheet__option--selected:not(:disabled)') || focusable()[0] || panel.value
  target?.focus()
}
function restoreFocus() {
  clearTimeout(closeTimer)
  closeTimer = undefined
  if (visible.value) return
  if (previousFocus?.isConnected) previousFocus.focus()
  previousFocus = null
}
function open() {
  if (visible.value) return
  clearTimeout(closeTimer)
  closeTimer = undefined
  if (!previousFocus && typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) previousFocus = document.activeElement
  draft.value = selectionSheetValues(props.modelValue, props.multiple, options.value)
  visible.value = true
  void focusFirst()
}
function close(notify = true) {
  if (!visible.value) return
  visible.value = false
  draft.value = []
  clearTimeout(closeTimer)
  // Also covers an open and close batched before Popup can mount its transition.
  closeTimer = setTimeout(restoreFocus, transitionDuration * 1000 + 50)
  if (notify) emit('update:show', false)
}
function cancel(reason: 'button' | 'close' | 'overlay' | 'escape') {
  if (!visible.value) return
  close()
  emit('cancel', { reason })
}
function toggle(option: SelectionSheetOption) {
  if (!visible.value || props.disabled || option.disabled) return
  const values = selected.value
  draft.value = props.multiple ? (values.includes(option.value) ? values.filter(value => value !== option.value) : [...values, option.value]) : [option.value]
}
function reset() {
  if (!visible.value || props.disabled) return
  draft.value = []
  emit('reset')
}
function confirm() {
  if (!canConfirm.value) return
  const result = selectionSheetResult(selected.value, props.multiple, options.value)
  close()
  emit('update:modelValue', result.value)
  emit('change', result)
}
// Batch parent prop updates before reading related value/options to avoid stale normalization.
watch(() => props.show, value => { if (value) open(); else close(false) }, { immediate: true })
watch([() => props.modelValue, () => props.multiple], () => {
  if (visible.value) draft.value = selectionSheetValues(props.modelValue, props.multiple, options.value)
}, { deep: true })
watch(options, () => {
  if (visible.value) draft.value = selectionSheetValues(draft.value, props.multiple, options.value)
}, { deep: true })
function onKeydown(event: KeyboardEvent) {
  if (!visible.value) return
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancel('escape'); return }
  const buttons = focusable()
  const active = document.activeElement
  if (event.key === 'Tab') {
    const first = buttons[0], last = buttons[buttons.length - 1]
    if (!first) { event.preventDefault(); panel.value?.focus(); return }
    if (event.shiftKey && (active === first || !panel.value?.contains(active))) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && (active === last || !panel.value?.contains(active))) { event.preventDefault(); first.focus() }
    return
  }
  if (!(active instanceof HTMLElement) || !active.matches('.shw-selection-sheet__option')) return
  const items = buttons.filter(button => button.classList.contains('shw-selection-sheet__option'))
  const index = items.indexOf(active as HTMLButtonElement)
  let target = index
  if (event.key === 'Home') target = 0
  else if (event.key === 'End') target = items.length - 1
  else if (event.key === 'ArrowRight') target += 1
  else if (event.key === 'ArrowLeft') target -= 1
  else if (event.key === 'ArrowDown') target += props.columns === 2 ? 2 : 1
  else if (event.key === 'ArrowUp') target -= props.columns === 2 ? 2 : 1
  else return
  event.preventDefault()
  items[(target % items.length + items.length) % items.length]?.focus()
}
function onFocusIn(event: FocusEvent) {
  if (visible.value && event.target instanceof Node && !panel.value?.contains(event.target)) (focusable()[0] || panel.value)?.focus()
}
watch(visible, value => {
  if (typeof document === 'undefined') return
  if (value) { document.addEventListener('keydown', onKeydown, true); document.addEventListener('focusin', onFocusIn) }
  else { document.removeEventListener('keydown', onKeydown, true); document.removeEventListener('focusin', onFocusIn) }
}, { flush: 'sync', immediate: true })
onBeforeUnmount(() => {
  alive = false
  clearTimeout(closeTimer)
  if (typeof document !== 'undefined') { document.removeEventListener('keydown', onKeydown, true); document.removeEventListener('focusin', onFocusIn) }
  if (previousFocus?.isConnected) previousFocus.focus()
})
</script>

<template>
  <ShwPopup :show="visible" position="bottom" round :duration="transitionDuration" :safe-area-inset-bottom="safeAreaInsetBottom" :z-index="zIndex" :close-on-click-overlay="false" :custom-style="popupStyle" @click-overlay="cancel('overlay')" @closed="restoreFocus">
    <div ref="panel" :class="['shw-selection-sheet', { 'shw-selection-sheet--safe': safeAreaInsetBottom }]" role="dialog" :aria-label="title" aria-modal="true" tabindex="-1">
      <div class="shw-selection-sheet__handle" aria-hidden="true" />
      <header class="shw-selection-sheet__header">
        <div class="shw-selection-sheet__heading"><div class="shw-selection-sheet__title">{{ title }}</div><div v-if="description" class="shw-selection-sheet__description">{{ description }}</div></div>
        <button type="button" class="shw-selection-sheet__close" aria-label="关闭" :disabled="!visible" @click="cancel('close')"><ShwIcon name="close" aria-hidden="true" /></button>
      </header>
      <div class="shw-selection-sheet__body">
        <div v-if="options.length" :class="['shw-selection-sheet__options', { 'shw-selection-sheet__options--two': columns === 2 }]" :role="multiple ? 'group' : 'radiogroup'" :aria-label="title" :aria-disabled="disabled">
          <button v-for="option in options" :key="`${typeof option.value}:${option.value}`" type="button" :class="['shw-selection-sheet__option', { 'shw-selection-sheet__option--selected': selected.includes(option.value) }]" :role="multiple ? 'checkbox' : 'radio'" :aria-checked="selected.includes(option.value)" :disabled="disabled || option.disabled || !visible" @click="toggle(option)">
            <span class="shw-selection-sheet__copy"><span class="shw-selection-sheet__text">{{ option.text }}</span><span v-if="option.subText" class="shw-selection-sheet__sub-text">{{ option.subText }}</span></span>
            <span :class="['shw-selection-sheet__mark', { 'shw-selection-sheet__mark--multiple': multiple }]" aria-hidden="true"><ShwIcon v-if="multiple && selected.includes(option.value)" name="check" /><span v-else-if="!multiple && selected.includes(option.value)" class="shw-selection-sheet__dot" /></span>
          </button>
        </div>
        <div v-else class="shw-selection-sheet__empty">{{ emptyText }}</div>
      </div>
      <div v-if="multiple" class="shw-selection-sheet__count" aria-live="polite">已选 {{ selected.length }} 项</div>
      <footer class="shw-selection-sheet__footer">
        <button type="button" class="shw-selection-sheet__button" :disabled="!visible || (resettable && disabled)" @click="resettable ? reset() : cancel('button')">{{ resettable ? resetText : cancelText }}</button>
        <button type="button" class="shw-selection-sheet__button shw-selection-sheet__button--primary" :disabled="!canConfirm" @click="confirm">{{ confirmText }}<template v-if="multiple">（{{ selected.length }}）</template></button>
      </footer>
    </div>
  </ShwPopup>
</template>

<style>
.shw-selection-sheet { display: flex; flex-direction: column; box-sizing: border-box; max-height: var(--shw-selection-sheet-max-height, 80vh); color: var(--shw-text-primary); }
.shw-selection-sheet--safe { max-height: calc(var(--shw-selection-sheet-max-height, 80vh) - env(safe-area-inset-bottom)); }
.shw-selection-sheet__handle { flex-shrink: 0; align-self: center; width: calc(var(--shw-space) * 10); height: var(--shw-space); margin: calc(var(--shw-space) * 2.5) 0 var(--shw-space-sm); border-radius: var(--shw-radius-round); background: var(--shw-border); }
.shw-selection-sheet__header { display: flex; align-items: flex-start; gap: var(--shw-space-md); flex-shrink: 0; padding: var(--shw-space-sm) var(--shw-space-lg) var(--shw-space-lg); }
.shw-selection-sheet__heading { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.shw-selection-sheet__title { font-size: calc(var(--shw-font-size-xl) + var(--shw-space) / 2); font-weight: var(--shw-font-weight-bold); line-height: 1.4; }
.shw-selection-sheet__description { margin-top: var(--shw-space-sm); font-size: var(--shw-font-size-sm); line-height: 1.5; color: var(--shw-text-secondary); }
.shw-selection-sheet__close { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: calc(var(--shw-space) * 7); height: calc(var(--shw-space) * 7); border: 0; border-radius: var(--shw-radius-round); background: var(--shw-bg-secondary); color: var(--shw-text-hint); font-size: var(--shw-font-size-lg); cursor: pointer; }
.shw-selection-sheet__body { min-height: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: 0 var(--shw-space-lg) var(--shw-space-lg); }
.shw-selection-sheet__options { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--shw-space-sm); }
.shw-selection-sheet__options--two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.shw-selection-sheet__option { display: flex; align-items: center; gap: var(--shw-space-md); box-sizing: border-box; min-width: 0; min-height: var(--shw-selection-sheet-option-min-height, calc(var(--shw-space) * 12)); margin: 0; padding: var(--shw-space-md); border: 1px solid var(--shw-border); border-radius: var(--shw-selection-sheet-option-radius, var(--shw-radius)); background: var(--shw-selection-sheet-option-bg, var(--shw-bg-secondary)); color: var(--shw-text-primary); text-align: left; font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.shw-selection-sheet__option--selected { border-color: var(--shw-primary); background: var(--shw-primary-light); color: var(--shw-primary); }
.shw-selection-sheet__copy { display: flex; flex: 1; flex-direction: column; min-width: 0; gap: var(--shw-space-xs); overflow-wrap: anywhere; }
.shw-selection-sheet__text { font-size: var(--shw-font-size-md); font-weight: var(--shw-font-weight-medium); line-height: 1.5; }
.shw-selection-sheet__sub-text { font-size: var(--shw-font-size-sm); line-height: 1.5; color: var(--shw-text-secondary); }
.shw-selection-sheet__mark { display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-sizing: border-box; width: var(--shw-font-size-xl); height: var(--shw-font-size-xl); border: 1px solid var(--shw-text-hint); border-radius: var(--shw-radius-round); }
.shw-selection-sheet__mark--multiple { border-radius: var(--shw-space-xs); font-size: var(--shw-font-size-sm); }
.shw-selection-sheet__option--selected .shw-selection-sheet__mark { border-color: var(--shw-primary); }
.shw-selection-sheet__option--selected .shw-selection-sheet__mark--multiple { background: var(--shw-primary); color: var(--shw-text-on-primary); }
.shw-selection-sheet__dot { width: 50%; height: 50%; border-radius: var(--shw-radius-round); background: var(--shw-primary); }
.shw-selection-sheet__option:disabled { cursor: default; opacity: 0.5; }
.shw-selection-sheet__count { flex-shrink: 0; padding: 0 var(--shw-space-lg) var(--shw-space-md); font-size: var(--shw-font-size-sm); color: var(--shw-primary); }
.shw-selection-sheet__empty { padding: var(--shw-space-xl) 0; color: var(--shw-text-hint); text-align: center; overflow-wrap: anywhere; font-size: var(--shw-font-size-md); }
.shw-selection-sheet__footer { display: flex; flex-shrink: 0; gap: var(--shw-space-md); padding: var(--shw-space-md) var(--shw-space-lg) var(--shw-space-lg); border-top: 1px solid var(--shw-border); }
.shw-selection-sheet__button { flex: 1; min-width: 0; box-sizing: border-box; min-height: calc(var(--shw-space) * 10.5); margin: 0; padding: var(--shw-space-sm) var(--shw-space-md); border: 1px solid var(--shw-border); border-radius: var(--shw-radius-round); background: var(--shw-bg-secondary); color: var(--shw-text-primary); font: inherit; font-size: var(--shw-font-size-md); font-weight: var(--shw-font-weight-medium); overflow-wrap: anywhere; cursor: pointer; }
.shw-selection-sheet__button--primary { background: var(--shw-primary); border-color: var(--shw-primary); color: var(--shw-text-on-primary); }
.shw-selection-sheet__button:disabled { opacity: 0.5; cursor: default; }
.shw-selection-sheet button:focus-visible { outline: calc(var(--shw-space) / 2) solid var(--shw-primary); outline-offset: calc(var(--shw-space) / 2); }
</style>
