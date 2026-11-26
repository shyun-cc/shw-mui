<script setup lang="ts">

import { computed, ref, watch } from 'vue'
import { clampTime, formatTime, timeBounds, timeColumns, timeValues, parseTime, selectedTime, type PickerResult } from '@shwkj/shw-mui-core'
import ShwIcon from '../icon/Icon.vue'
import ShwPicker from '../picker/Picker.vue'
import ShwPopup from '../popup/Popup.vue'
import ShwButton from '../button/Button.vue'
const props = withDefaults(defineProps<{ modelValue?: string; minTime?: string; maxTime?: string; minuteStep?: number; title?: string; label?: string; labelInline?: boolean; placeholder?: string; clearable?: boolean; disabled?: boolean; arrowIcon?: string; zIndex?: number }>(), { modelValue: '', minTime: '', maxTime: '', minuteStep: 1, title: '选择时间', label: '', labelInline: false, placeholder: '请选择时间', clearable: false, disabled: false, arrowIcon: 'arrow-right', zIndex: 100 })
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>()
const show = ref(false), draft = ref<number | null>(null)
const bounds = computed(() => timeBounds(props.minTime, props.maxTime))
/** 时分列补零显示 `08`，不带「时/分」后缀 */
const columns = computed(() => timeColumns(bounds.value, props.minuteStep).map(hour => ({ ...hour, text: String(hour.value).padStart(2, '0'), children: (hour.children ?? []).map(minute => ({ ...minute, text: String(minute.value).padStart(2, '0') })) })))
const draftValues = computed(() => timeValues(draft.value))
const display = computed(() => { const value = parseTime(props.modelValue); return value === null ? '' : formatTime(value) })
function open() { if (props.disabled) return; draft.value = clampTime(parseTime(props.modelValue), bounds.value, props.minuteStep); show.value = true }
function onPickerChange(result: PickerResult) { draft.value = selectedTime(result.selectedValues, bounds.value, props.minuteStep) }
function confirm() { if (draft.value === null || props.disabled) return; const value = formatTime(draft.value); show.value = false; emit('update:modelValue', value); emit('change', value) }
function clear() { if (props.disabled) return; emit('update:modelValue', ''); emit('change', '') }
watch(() => [props.minTime, props.maxTime, props.minuteStep], () => { if (show.value) draft.value = clampTime(draft.value, bounds.value, props.minuteStep) })

</script>

<template>

  <div :class="['shw-time-picker', { 'shw-time-picker--inline': labelInline, 'shw-time-picker--disabled': disabled }]">
    <div v-if="label && !labelInline" class="shw-time-picker__label">{{ label }}</div>
    <div class="shw-time-picker__trigger">
      <button type="button" class="shw-time-picker__open" :disabled="disabled" :aria-label="`${label || title}: ${display || placeholder}`" @click="open">
        <span v-if="label && labelInline" class="shw-time-picker__inline-label">{{ label }}</span>
        <span :class="['shw-time-picker__value', { 'shw-time-picker__value--placeholder': !display }]">{{ display || placeholder }}</span>
        <span class="shw-time-picker__icon"><ShwIcon :name="arrowIcon" class="shw-time-picker__arrow" /></span>
      </button>
      <button v-if="clearable && display && !disabled" type="button" class="shw-time-picker__clear" aria-label="清空时间" @click="clear">
        <ShwIcon name="clear" />
      </button>
    </div>
    <ShwPopup v-model:show="show" position="bottom" round :z-index="zIndex" custom-style="--shw-surface: var(--shw-surface-elevated)">
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">{{ title }}</div>
        <ShwPicker :columns="columns" :model-value="draftValues" :show-toolbar="false" :visible-option-num="6" :column-labels="['小时', '分钟']" @change="onPickerChange" />
        <div class="shw-list-picker__footer">
          <ShwButton class="shw-list-picker__btn shw-list-picker__btn--cancel" text="取消" @click="show = false" />
          <ShwButton class="shw-list-picker__btn" type="primary" text="确定" :disabled="draft === null" @click="confirm" />
        </div>
      </div>
    </ShwPopup>
  </div>

</template>

<style>

.shw-time-picker { color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-time-picker__label { padding: 0 var(--shw-space-xxs) var(--shw-space-xs); color: var(--shw-text-secondary); font-size: var(--shw-picker-label-font-size, var(--shw-font-size-sm)); line-height: var(--shw-picker-label-line-height, inherit); }
.shw-time-picker__trigger {
  display: flex; align-items: center; box-sizing: border-box; min-height: var(--shw-picker-height, var(--shw-control-height-md));
  border: var(--shw-picker-border, none); border-radius: var(--shw-field-radius, var(--shw-radius)); background: var(--shw-field-bg); box-shadow: var(--shw-field-shadow, none);
}
.shw-time-picker__open { display: flex; align-items: center; gap: var(--shw-space-xs); flex: 1; min-width: 0; min-height: var(--shw-picker-height, var(--shw-control-height-md)); padding: 0 var(--shw-field-padding, var(--shw-space-lg)); border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.shw-time-picker__inline-label { flex: none; }
.shw-time-picker__value { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.shw-time-picker--inline .shw-time-picker__value { text-align: right; }
.shw-time-picker__value--placeholder, .shw-time-picker__icon { color: var(--shw-text-hint); }
.shw-time-picker__icon { display: flex; align-items: center; }
.shw-time-picker__arrow.shw-time-picker__arrow { line-height: inherit; vertical-align: top; }
.shw-time-picker__clear { display: flex; align-items: center; padding: 0 var(--shw-space-lg) 0 0; border: 0; background: transparent; color: var(--shw-text-hint); cursor: pointer; }
.shw-time-picker--disabled { opacity: var(--shw-picker-disabled-opacity, 0.5); }
.shw-time-picker--disabled .shw-time-picker__trigger { background: var(--shw-picker-disabled-bg, var(--shw-field-bg)); box-shadow: none; }
.shw-time-picker--disabled .shw-time-picker__value { color: var(--shw-picker-disabled-color, var(--shw-text-primary)); }
.shw-time-picker--disabled .shw-time-picker__value--placeholder, .shw-time-picker--disabled .shw-time-picker__icon { color: var(--shw-picker-disabled-color, var(--shw-text-hint)); }
.shw-time-picker--disabled .shw-time-picker__open { cursor: not-allowed; }

</style>
