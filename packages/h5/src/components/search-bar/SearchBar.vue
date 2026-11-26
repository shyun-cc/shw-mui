<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import ShwButton from '../button/Button.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string; placeholder?: string; searchButtonText?: string; showSearchButton?: boolean
    searchMode?: 'confirm' | 'input'; debounceMs?: number; showAction?: boolean; actionText?: string
    readonly?: boolean; disabled?: boolean; maxlength?: number; background?: string; searchOnEnter?: boolean
    searchButtonPosition?: 'inside' | 'outside'; searchButtonRound?: boolean; clearTrigger?: 'always' | 'focus'; clearIcon?: string
  }>(),
  {
    modelValue: '', placeholder: '搜索', searchButtonText: '搜索', showSearchButton: true, searchMode: 'confirm',
    debounceMs: 300, showAction: false, actionText: '取消', readonly: false, disabled: false, maxlength: -1, background: '', searchOnEnter: true,
    searchButtonPosition: 'outside', searchButtonRound: false, clearTrigger: 'focus', clearIcon: 'close',
  },
)
const emit = defineEmits<{
  click: [];
  'update:modelValue': [v: string]; change: [v: string]; search: [v: string]; clear: []; cancel: []; focus: [e: FocusEvent]; blur: [e: FocusEvent]
}>()
const input = ref<HTMLInputElement>()
const focused = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
const stop = () => { if (timer) { clearTimeout(timer); timer = undefined } }
onBeforeUnmount(stop)
watch(() => [props.readonly, props.disabled], () => { if (props.readonly || props.disabled) { stop(); input.value?.blur() } })
function click() { if (props.readonly && !props.disabled) emit('click') }

function update(v: string) {
  if (props.readonly || props.disabled) return
  const had = props.modelValue !== ''
  emit('update:modelValue', v)
  emit('change', v)
  if (v === '' && had) {
    stop()
    emit('clear')
    emit('search', '')
    return
  }
  if (props.searchMode === 'input') {
    stop()
    timer = setTimeout(() => { timer = undefined; emit('search', v) }, props.debounceMs)
  }
}
function onInput(e: Event) { update((e.target as HTMLInputElement).value) }
function search() {
  if (props.disabled || props.readonly) return
  stop()
  emit('search', props.modelValue)
}
function clear() { if (props.readonly || props.disabled) return; update(''); input.value?.focus() }
function cancel() {
  if (props.disabled) return
  stop()
  if (props.readonly) { emit('cancel'); return }
  if (props.modelValue !== '') { emit('update:modelValue', ''); emit('change', '') }
  input.value?.blur()
  emit('cancel')
}
</script>

<template>
  <div :class="['shw-search-bar', { 'shw-search-bar--disabled': disabled }]" :style="background ? { background } : undefined" @click="click">
    <div v-if="$slots.left" @click.stop><slot name="left" /></div>
    <form class="shw-search-bar__field" action="" @submit.prevent="searchOnEnter && search()">
      <ShwIcon name="search" class="shw-search-bar__icon" />
      <button v-if="readonly" type="button" :disabled="disabled" :class="['shw-search-bar__input', 'shw-search-bar__readonly', { 'shw-search-bar__readonly--placeholder': !modelValue }]">{{ modelValue || placeholder }}</button>
      <input v-else
        ref="input" class="shw-search-bar__input" type="search" enterkeyhint="search"
        :value="modelValue" :placeholder="placeholder" :disabled="disabled" :maxlength="maxlength >= 0 ? maxlength : undefined"
        @input="onInput" @focus="focused = true; emit('focus', $event)" @blur="focused = false; emit('blur', $event)"
      />
      <ShwIcon v-if="!readonly && modelValue && !disabled && (clearTrigger !== 'focus' || focused)" :name="clearIcon" class="shw-search-bar__clear" @mousedown.prevent @click="clear" />
      <ShwButton
        v-if="!readonly && showSearchButton && searchButtonPosition !== 'outside'" class="shw-search-bar__button" type="primary" size="small" :round="searchButtonRound"
        :text="searchButtonText" :disabled="disabled" @click="search"
      />
    </form>
    <ShwButton
      v-if="!readonly && showSearchButton && searchButtonPosition === 'outside'" class="shw-search-bar__button" type="primary" size="small" :round="searchButtonRound"
      :text="searchButtonText" :disabled="disabled" @click="search"
    />
    <div v-if="showAction || $slots.action" @click.stop><slot name="action"><span v-if="showAction" class="shw-search-bar__action" @click="cancel">{{ actionText }}</span></slot></div>
  </div>
</template>

<style>
.shw-search-bar { display: flex; align-items: center; gap: var(--shw-search-bar-gap, var(--shw-space-sm)); box-sizing: border-box; padding: var(--shw-search-bar-padding, calc(var(--shw-space) * 2.5) var(--shw-space-lg) 0); }
.shw-search-bar__field {
  display: flex; flex: 1; align-items: center; box-sizing: border-box; min-width: 0; height: var(--shw-search-bar-field-height, calc(var(--shw-space) * 10)); margin: 0;
  padding: var(--shw-search-bar-field-padding, 0 var(--shw-space-md)); border-radius: var(--shw-search-bar-field-radius, var(--shw-space-sm));
  background: var(--shw-search-bar-field-bg, var(--shw-surface)); box-shadow: var(--shw-search-bar-field-shadow, var(--shw-shadow-elevated));
}
.shw-search-bar__icon { flex: none; margin-right: var(--shw-space-xs); color: var(--shw-text-hint); font-size: var(--shw-font-size-lg); }
.shw-search-bar__input {
  flex: 1; min-width: 0; height: 100%; margin: 0; padding: 0; border: 0; outline: none; background: transparent;
  color: var(--shw-text-primary); font-size: var(--shw-font-size-md); -webkit-appearance: none; appearance: none;
}
.shw-search-bar__input::placeholder { color: var(--shw-input-placeholder-color, var(--shw-text-hint)); }
.shw-search-bar__input::-webkit-search-cancel-button { display: none; }
.shw-search-bar__clear { flex: none; padding: 0 var(--shw-space-xs); color: var(--shw-text-hint); font-size: var(--shw-font-size-lg); cursor: pointer; }
.shw-search-bar__button { flex: none; }
/* 外置搜索按钮默认与输入框等高（--shw-search-bar-button-height 可单独改） */
.shw-search-bar > .shw-search-bar__button { --shw-control-height-sm: var(--shw-search-bar-button-height, var(--shw-search-bar-field-height, calc(var(--shw-space) * 10))); }
.shw-search-bar__action { flex: none; padding-left: 0; color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); cursor: pointer; }
.shw-search-bar--disabled .shw-search-bar__input { color: var(--shw-text-disabled); }
.shw-search-bar__readonly { display: flex; align-items: center; text-align: left; cursor: pointer; }
.shw-search-bar__readonly--placeholder { color: var(--shw-input-placeholder-color, var(--shw-text-hint)); }
</style>
