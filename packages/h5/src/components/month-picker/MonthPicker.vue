<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { clampMonth, formatMonth, monthBounds, monthColumns, monthValues, parseMonth, selectedMonth, type MonthInput, type PickerResult } from '@shwkj/shw-mui-core'
import ShwIcon from '../icon/Icon.vue'
import ShwPicker from '../picker/Picker.vue'
import ShwPopup from '../popup/Popup.vue'
import ShwButton from '../button/Button.vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  minDate?: MonthInput
  maxDate?: MonthInput
  title?: string
  label?: string
  labelInline?: boolean
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
  arrowIcon?: string
  zIndex?: number
}>(), {
  modelValue: '', title: '选择年月', label: '', labelInline: false,
  placeholder: '请选择年月', clearable: false, disabled: false, arrowIcon: 'arrow-right', zIndex: 100,
})
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>()

const show = ref(false)
const draft = ref<number | null>(null)
const bounds = computed(() => monthBounds(props.minDate, props.maxDate))
/** 年列显示 `2021`，月列补零显示 `01`，不带「年/月」后缀 */
const columns = computed(() => monthColumns(bounds.value).map((y) => ({
  ...y, text: String(y.value), children: (y.children ?? []).map((m) => ({ ...m, text: String(m.value).padStart(2, '0') })),
})))
const draftValues = computed(() => monthValues(draft.value))
const display = computed(() => {
  const month = parseMonth(props.modelValue)
  return month === null ? '' : formatMonth(month)
})

function open() {
  if (props.disabled) return
  draft.value = clampMonth(parseMonth(props.modelValue), bounds.value)
  show.value = true
}
function onPickerChange(result: PickerResult) {
  draft.value = selectedMonth(result.selectedValues, bounds.value)
}
function confirm() {
  if (draft.value === null || props.disabled) return
  const value = formatMonth(draft.value)
  show.value = false
  emit('update:modelValue', value)
  emit('change', value)
}
function clear() {
  if (props.disabled) return
  emit('update:modelValue', '')
  emit('change', '')
}
watch(bounds, (next) => {
  if (show.value) draft.value = clampMonth(draft.value, next)
})
</script>

<template>
  <div :class="['shw-month-picker', { 'shw-month-picker--inline': labelInline, 'shw-month-picker--disabled': disabled }]">
    <div v-if="label && !labelInline" class="shw-month-picker__label">{{ label }}</div>
    <div class="shw-month-picker__trigger">
      <button type="button" class="shw-month-picker__open" :disabled="disabled" :aria-label="`${label || title}: ${display || placeholder}`" @click="open">
        <span v-if="label && labelInline" class="shw-month-picker__inline-label">{{ label }}</span>
        <span :class="['shw-month-picker__value', { 'shw-month-picker__value--placeholder': !display }]">{{ display || placeholder }}</span>
        <span class="shw-month-picker__icon"><ShwIcon :name="arrowIcon" class="shw-month-picker__arrow" /></span>
      </button>
      <button v-if="clearable && display && !disabled" type="button" class="shw-month-picker__clear" aria-label="清空年月" @click="clear">
        <ShwIcon name="clear" />
      </button>
    </div>
    <ShwPopup v-model:show="show" position="bottom" round :z-index="zIndex" custom-style="--shw-surface: var(--shw-surface-elevated)">
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">{{ title }}</div>
        <ShwPicker :columns="columns" :model-value="draftValues" :show-toolbar="false" :visible-option-num="6" :column-labels="['年份', '月份']" @change="onPickerChange" />
        <div class="shw-list-picker__footer">
          <ShwButton class="shw-list-picker__btn shw-list-picker__btn--cancel" text="取消" @click="show = false" />
          <ShwButton class="shw-list-picker__btn" type="primary" text="确定" :disabled="draft === null" @click="confirm" />
        </div>
      </div>
    </ShwPopup>
  </div>
</template>

<style>
.shw-month-picker { color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-month-picker__label { padding: 0 var(--shw-space-xxs) var(--shw-space-xs); color: var(--shw-text-secondary); font-size: var(--shw-picker-label-font-size, var(--shw-font-size-sm)); line-height: var(--shw-picker-label-line-height, inherit); }
.shw-month-picker__trigger {
  display: flex; align-items: center; box-sizing: border-box; min-height: var(--shw-picker-height, var(--shw-control-height-md));
  border: var(--shw-picker-border, none); border-radius: var(--shw-field-radius, var(--shw-radius)); background: var(--shw-field-bg); box-shadow: var(--shw-field-shadow, none);
}
.shw-month-picker__open { display: flex; align-items: center; gap: var(--shw-space-xs); flex: 1; min-width: 0; min-height: var(--shw-picker-height, var(--shw-control-height-md)); padding: 0 var(--shw-field-padding, var(--shw-space-lg)); border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.shw-month-picker__inline-label { flex: none; }
.shw-month-picker__value { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.shw-month-picker--inline .shw-month-picker__value { text-align: right; }
.shw-month-picker__value--placeholder, .shw-month-picker__icon { color: var(--shw-text-hint); }
.shw-month-picker__icon { display: flex; align-items: center; }
.shw-month-picker__arrow.shw-month-picker__arrow { line-height: inherit; vertical-align: top; }
.shw-month-picker__clear { display: flex; align-items: center; padding: 0 var(--shw-space-lg) 0 0; border: 0; background: transparent; color: var(--shw-text-hint); cursor: pointer; }
.shw-month-picker--disabled { opacity: var(--shw-picker-disabled-opacity, 0.5); }
.shw-month-picker--disabled .shw-month-picker__trigger { background: var(--shw-picker-disabled-bg, var(--shw-field-bg)); box-shadow: none; }
.shw-month-picker--disabled .shw-month-picker__value { color: var(--shw-picker-disabled-color, var(--shw-text-primary)); }
.shw-month-picker--disabled .shw-month-picker__value--placeholder, .shw-month-picker--disabled .shw-month-picker__icon { color: var(--shw-picker-disabled-color, var(--shw-text-hint)); }
.shw-month-picker--disabled .shw-month-picker__open { cursor: not-allowed; }
</style>
