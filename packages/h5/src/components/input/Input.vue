<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import ShwIcon from '../icon/Icon.vue'

export type InputType = 'text' | 'number' | 'digit' | 'tel' | 'idcard' | 'password' | 'textarea'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: InputType
    placeholder?: string
    inputAlign?: 'left' | 'center' | 'right'
    disabled?: boolean
    readonly?: boolean
    clickable?: boolean
    active?: boolean
    size?: 'normal' | 'large'
    leftIcon?: string
    rightIcon?: string
    clearable?: boolean
    clearIcon?: string
    clearTrigger?: 'focus' | 'always'
    showPassword?: boolean
    maxlength?: number
    showWordLimit?: boolean
    rows?: number
    autosize?: boolean
    error?: boolean
    errorMessage?: string
    errorMessageAlign?: 'left' | 'center' | 'right'
    formatter?: (v: string) => string
  }>(),
  {
    modelValue: '', type: 'text', placeholder: '', inputAlign: 'left', disabled: false, readonly: false, clickable: false, active: false,
    size: 'normal', leftIcon: '', rightIcon: '', clearable: false, clearIcon: 'clear', clearTrigger: 'focus', showPassword: false,
    maxlength: -1, showWordLimit: false, rows: 3, autosize: true, error: false, errorMessage: '', errorMessageAlign: 'left',
  },
)
const emit = defineEmits<{
  'update:modelValue': [v: string]
  input: [v: string]
  focus: [e: FocusEvent]
  blur: [e: FocusEvent]
  confirm: [v: string]
  clear: []
  clickInput: [e: MouseEvent]
  clickLeftIcon: [e: MouseEvent]
  clickRightIcon: [e: MouseEvent]
}>()

const el = ref<HTMLInputElement | HTMLTextAreaElement>()
const focused = ref(false)
const plain = ref(false)
const composing = ref(false)
const text = computed(() => String(props.modelValue ?? ''))
const clickText = computed(() => props.type === 'password' && !plain.value ? '•'.repeat([...text.value].length) : text.value)
const length = computed(() => [...text.value].length)
const isError = computed(() => props.error || !!props.errorMessage)
const textareaHeight = computed(() => `var(--shw-textarea-height, calc(var(--shw-space) * 6 * ${props.rows}))`)
type InputMode = 'text' | 'decimal' | 'numeric' | 'tel'
const inputmode = computed(() => ({ number: 'numeric', digit: 'decimal', tel: 'tel', idcard: 'text' } as Record<string, InputMode>)[props.type])
const nativeType = computed(() => (props.type === 'password' && !plain.value ? 'password' : props.type === 'tel' ? 'tel' : 'text'))
const showClear = computed(
  () => props.clearable && !props.disabled && !props.readonly && !props.clickable && text.value !== '' && (props.clearTrigger === 'always' || focused.value),
)

function limit(v: string) {
  return props.maxlength >= 0 && [...v].length > props.maxlength ? [...v].slice(0, props.maxlength).join('') : v
}
function update(raw: string) {
  if (props.disabled || props.readonly || props.clickable) return
  let v = limit(raw)
  if (props.formatter) v = props.formatter(v)
  if (el.value && el.value.value !== v) el.value.value = v
  if (v !== text.value) {
    emit('update:modelValue', v)
    emit('input', v)
  }
}
function onInput(e: Event) {
  if (!composing.value) update((e.target as HTMLInputElement).value)
}
function onCompositionEnd(e: Event) {
  composing.value = false
  update((e.target as HTMLInputElement).value)
}
function onFocus(e: FocusEvent) {
  focused.value = true
  emit('focus', e)
}
function onBlur(e: FocusEvent) {
  // 延后置失焦，保证点击清除按钮时仍可见
  setTimeout(() => (focused.value = false), 150)
  emit('blur', e)
}
function onClear() {
  if (props.disabled || props.readonly || props.clickable) return
  update('')
  emit('clear')
  nextTick(() => el.value?.focus())
}
function autoHeight() {
  if (props.type !== 'textarea' || !props.autosize || !el.value) return
  el.value.style.height = 'auto'
  el.value.style.height = `${el.value.scrollHeight}px`
}
// 固定高度由模板的 height 样式管理；这里只处理自动增高模式。
watch([text, () => props.autosize, () => props.rows, () => props.type], () => nextTick(autoHeight), { immediate: true })

function clickInput(event: MouseEvent) { if (!props.disabled) emit('clickInput', event) }
defineExpose({ focus: () => { if (!props.disabled && !props.clickable) el.value?.focus() }, blur: () => el.value?.blur() })
</script>

<template>
  <div :class="['shw-input', `shw-input--${size}`, {
    'shw-input--card': true, 'shw-input--textarea': type === 'textarea', 'shw-input--error': isError,
    'shw-input--active': active && !disabled, 'shw-input--disabled': disabled, 'shw-input--readonly': readonly && !disabled,
  }]">
    <div class="shw-input__body">
      <span v-if="$slots['left-icon'] || leftIcon" class="shw-input__icon" @click="emit('clickLeftIcon', $event)">
        <slot name="left-icon"><ShwIcon :name="leftIcon" /></slot>
      </span>
      <button v-if="clickable" type="button" :disabled="disabled" class="shw-input__control shw-input__control--clickable" :class="{ 'shw-input__click-placeholder': !text }" :style="{ textAlign: inputAlign, justifyContent: inputAlign === 'right' ? 'flex-end' : inputAlign === 'center' ? 'center' : 'flex-start' }" @click="clickInput">{{ clickText || placeholder }}</button>
      <textarea
        v-else-if="type === 'textarea'" ref="el" :class="['shw-input__control', 'shw-input__control--textarea', { 'shw-input__control--fixed': !autosize }]"
        :value="text" :rows="rows" :placeholder="placeholder" :disabled="disabled" :readonly="readonly"
        :style="{ textAlign: inputAlign, height: autosize ? undefined : textareaHeight, minHeight: autosize ? textareaHeight : undefined }"
        @input="onInput" @compositionstart="composing = true" @compositionend="onCompositionEnd"
        @focus="onFocus" @blur="onBlur" @click="clickInput"
      />
      <input
        v-else ref="el" class="shw-input__control" :type="nativeType" :inputmode="inputmode"
        :value="text" :placeholder="placeholder" :disabled="disabled" :readonly="readonly"
        :style="{ textAlign: inputAlign }"
        @input="onInput" @compositionstart="composing = true" @compositionend="onCompositionEnd"
        @focus="onFocus" @blur="onBlur" @click="clickInput" @keyup.enter="emit('confirm', text)"
      />
      <ShwIcon v-if="showClear" :name="clearIcon" class="shw-input__icon shw-input__clear" @mousedown.prevent @click="onClear" />
      <ShwIcon
        v-if="type === 'password' && showPassword" :name="plain ? 'eye-off' : 'eye'"
        class="shw-input__icon" @mousedown.prevent @click="plain = !plain"
      />
      <span v-if="$slots['right-icon'] || rightIcon" class="shw-input__icon" @click="emit('clickRightIcon', $event)">
        <slot name="right-icon"><ShwIcon :name="rightIcon" /></slot>
      </span>
    </div>
    <div v-if="showWordLimit && maxlength >= 0" class="shw-input__limit">{{ length }}/{{ maxlength }}</div>
    <div v-if="errorMessage" class="shw-input__error" :style="{ textAlign: errorMessageAlign }">{{ errorMessage }}</div>
  </div>
</template>

<style>
.shw-input { box-sizing: border-box; width: 100%; color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-input--card {
  padding: var(--shw-input-card-padding-y, calc(var(--shw-space) * 2.5)) var(--shw-field-padding, var(--shw-space-lg)); border-radius: var(--shw-field-radius, var(--shw-radius));
  background: var(--shw-field-bg); box-shadow: var(--shw-field-shadow, var(--shw-shadow-elevated));
}
.shw-input__body { display: flex; align-items: center; min-height: var(--shw-input-height, calc(var(--shw-space) * 6)); }
.shw-input--large { font-size: var(--shw-font-size-lg); }
.shw-input--large .shw-input__body { min-height: var(--shw-input-height, calc(var(--shw-control-height-lg) - var(--shw-space) * 5)); }
.shw-input__control {
  flex: 1; min-width: 0; margin: 0; padding: 0; border: 0; outline: none; background: transparent;
  color: inherit; font: inherit; line-height: 1.5; -webkit-appearance: none; appearance: none;
}
.shw-input__control::placeholder { color: var(--shw-input-placeholder-color, var(--shw-text-hint)); }
.shw-input__control--textarea { resize: none; padding: var(--shw-textarea-padding, 0); overflow: hidden; line-height: var(--shw-textarea-line-height, calc(var(--shw-space) * 6)); }
.shw-input--disabled .shw-input__control { color: var(--shw-text-disabled); -webkit-text-fill-color: var(--shw-text-disabled); }
.shw-input--card.shw-input--disabled { background: var(--shw-input-disabled-bg, var(--shw-bg-disabled)); box-shadow: none; }
.shw-input--readonly .shw-input__control { color: var(--shw-input-readonly-color, var(--shw-text-secondary)); }
/* 多行输入：上下内边距由卡片提供（默认 10px，textarea 自身无内边距） */
.shw-input--textarea.shw-input--card { padding-top: var(--shw-textarea-card-padding-y, calc(var(--shw-space) * 2.5)); padding-bottom: var(--shw-textarea-card-padding-y, calc(var(--shw-space) * 2.5)); }
.shw-input__icon {
  display: inline-flex; align-items: center; min-height: var(--shw-input-line-height, calc(var(--shw-space) * 6));
  color: var(--shw-text-hint); font-size: var(--shw-input-icon-size, calc(var(--shw-space) * 4)); cursor: pointer;
}
.shw-input__icon + .shw-input__control, .shw-input__control + .shw-input__icon, .shw-input__icon + .shw-input__icon { margin-left: var(--shw-space-xs); }
.shw-input--error .shw-input__control { color: var(--shw-input-error-color, inherit); }
.shw-input__limit {
  margin-top: var(--shw-input-limit-gap, var(--shw-space-xs)); padding-bottom: var(--shw-input-limit-padding-bottom, 0);
  line-height: var(--shw-input-limit-line-height, var(--shw-space-lg)); text-align: right; color: var(--shw-text-hint); font-size: var(--shw-font-size-sm);
}
.shw-input__error { padding-bottom: var(--shw-space-xs); color: var(--shw-error); font-size: var(--shw-font-size-sm); }

.shw-input__control--fixed { overflow-y: auto; }
.shw-input--disabled .shw-input__control::placeholder { -webkit-text-fill-color: var(--shw-input-disabled-placeholder-color, var(--shw-input-placeholder-color, var(--shw-text-hint))); }

.shw-input--active { --shw-field-bg: var(--shw-primary-light); --shw-field-shadow: 0 0 0 1px var(--shw-primary); }
.shw-input__control--clickable { display: flex; align-items: center; align-self: stretch; min-height: var(--shw-input-height, calc(var(--shw-space) * 6)); white-space: pre-wrap; cursor: pointer; }
.shw-input__click-placeholder { color: var(--shw-input-placeholder-color, var(--shw-text-hint)); }
</style>
