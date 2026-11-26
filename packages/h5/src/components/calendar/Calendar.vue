<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { initialTimeParts, joinDateTime, splitDateTime, type CalendarDayInfo, type CalendarFormatter, type CalendarTimeMode, type PickerResult } from '@shwkj/shw-mui-core'
import { showToast } from '../feedback'
import ShwPopup from '../popup/Popup.vue'
import ShwIcon from '../icon/Icon.vue'
import ShwButton from '../button/Button.vue'
import ShwPicker from '../picker/Picker.vue'
import ShwCalendarPanel from '../calendar-panel/CalendarPanel.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string; title?: string; label?: string; labelInline?: boolean; placeholder?: string
    dayInfo?: Record<string, CalendarDayInfo>; formatter?: CalendarFormatter; rangeStartText?: string; rangeEndText?: string; minDate?: string; maxDate?: string; clearable?: boolean; disabled?: boolean; arrowIcon?: string; zIndex?: number
    /** 时间设置（#316）：'' 只选日期；'minute' 增加 HH:mm；'second' 增加 HH:mm:ss */
    time?: CalendarTimeMode
  }>(),
  { modelValue: '', title: '选择日期', label: '', labelInline: false, placeholder: '请选择日期', dayInfo: () => ({}), rangeStartText: '', rangeEndText: '', minDate: '', maxDate: '', clearable: false, disabled: false, arrowIcon: 'arrow-right', zIndex: 100, time: '' },
)
const emit = defineEmits<{ 'update:modelValue': [v: string]; change: [v: string] }>()
const show = ref(false)
const temp = ref('')
const timeParts = ref<string[]>([])
const showTime = ref(false)
const timeDraft = ref<string[]>([])
const timeLabels = computed(() => props.time === 'second' ? ['小时', '分钟', '秒'] : ['小时', '分钟'])
const timeColumns = computed(() => timeLabels.value.map((_, i) => Array.from({ length: i === 0 ? 24 : 60 }, (_, value) => {
  const text = String(value).padStart(2, '0')
  return { text, value: text }
})))
watch(show, (visible) => { if (!visible) showTime.value = false })
watch(showTime, (visible) => { if (!visible) timeDraft.value = [] })
const panel = ref<InstanceType<typeof ShwCalendarPanel>>()
// 无时间模式下，带时间部分的值只显示日期
const display = computed(() => props.time ? props.modelValue : (splitDateTime(props.modelValue).date || props.modelValue))

function open() {
  if (props.disabled) return
  temp.value = splitDateTime(props.modelValue).date
  timeParts.value = props.time ? initialTimeParts(props.modelValue, props.time) : []
  panel.value?.reset(temp.value)
  show.value = true
}
function openTime() {
  if (!show.value || props.disabled || !props.time) return
  timeDraft.value = [...timeParts.value]
  showTime.value = true
}
function onTimeChange(result: PickerResult) { if (showTime.value && !props.disabled) timeDraft.value = result.selectedValues.map(String) }
function confirmTime() {
  if (!show.value || !showTime.value || props.disabled || !props.time) return
  timeParts.value = [...timeDraft.value]
  showTime.value = false
}
function confirm() {
  if (!temp.value || props.disabled) return
  if (!panel.value || panel.value.isDateDisabled(temp.value)) { showToast({ title: '所选日期不可用' }); return }
  const value = joinDateTime(temp.value, timeParts.value, props.time)
  show.value = false
  emit('update:modelValue', value)
  emit('change', value)
}
function clear() {
  if (props.disabled) return
  emit('update:modelValue', '')
  emit('change', '')
}
</script>

<template>
  <div :class="['shw-list-picker', { 'shw-list-picker--inline': labelInline, 'shw-list-picker--card': true, 'shw-list-picker--disabled': disabled }]">
    <div v-if="label && !labelInline" class="shw-list-picker__label">{{ label }}</div>
    <div class="shw-list-picker__trigger" @click="open">
      <span v-if="label && labelInline" class="shw-list-picker__inline-label">{{ label }}</span>
      <span :class="['shw-list-picker__value', { 'shw-list-picker__value--placeholder': !display }]">{{ display || placeholder }}</span>
      <span v-if="clearable && modelValue && !disabled" class="shw-list-picker__icon shw-list-picker__clear" @click.stop="clear"><ShwIcon name="close" /></span>
      <span v-else class="shw-list-picker__icon"><ShwIcon :name="arrowIcon" class="shw-list-picker__arrow" /></span>
    </div>
    <ShwPopup v-model:show="show" position="bottom" round :z-index="zIndex" custom-style="--shw-surface: var(--shw-surface-elevated)">
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">{{ title }}</div>
        <ShwCalendarPanel ref="panel" :day-info="dayInfo" :formatter="formatter" :range-start-text="rangeStartText" :range-end-text="rangeEndText" :selected="temp" :min-date="minDate" :max-date="maxDate" @select="temp = $event" />
        <div v-if="time" class="shw-calendar__time">
          <button type="button" class="shw-calendar__time-open" :disabled="disabled" :aria-label="`选择时间：${timeParts.join(':')}`" @click="openTime">
            <span class="shw-calendar__time-label">时间</span>
            <span class="shw-calendar__time-value">{{ timeParts.join(':') }}</span>
            <ShwIcon name="arrow-right" class="shw-calendar__time-arrow" />
          </button>
        </div>
        <div class="shw-list-picker__footer">
          <ShwButton class="shw-list-picker__btn shw-list-picker__btn--cancel" text="取消" @click="show = false" />
          <ShwButton class="shw-list-picker__btn" type="primary" text="确定" :disabled="!temp || disabled" @click="confirm" />
        </div>
      </div>
    </ShwPopup>
    <ShwPopup v-model:show="showTime" position="bottom" round :z-index="zIndex + 1" custom-style="--shw-surface: var(--shw-surface-elevated)">
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">选择时间</div>
        <ShwPicker v-if="showTime" :columns="timeColumns" :model-value="timeDraft" :show-toolbar="false" :visible-option-num="6" :column-labels="timeLabels" :readonly="disabled" @change="onTimeChange" />
        <div class="shw-list-picker__footer">
          <ShwButton class="shw-list-picker__btn shw-list-picker__btn--cancel" text="取消" @click="showTime = false" />
          <ShwButton class="shw-list-picker__btn" type="primary" text="确定" :disabled="disabled" @click="confirmTime" />
        </div>
      </div>
    </ShwPopup>
  </div>
</template>

<style>
.shw-calendar__time { flex: none; padding: var(--shw-space-xs) var(--shw-space-lg); border-top: 1px solid var(--shw-border); }
.shw-calendar__time-open {
  display: flex; align-items: center; box-sizing: border-box; width: 100%; min-height: var(--shw-control-height-md); gap: var(--shw-space-sm);
  margin: 0; padding: var(--shw-space-xs) var(--shw-space-lg); border: 0; border-radius: var(--shw-radius-sm);
  background: var(--shw-bg-tertiary); color: var(--shw-text-primary); font: inherit; font-size: var(--shw-font-size-md); cursor: pointer;
}
.shw-calendar__time-label { flex: none; }
.shw-calendar__time-value { flex: 1; text-align: center; font-size: var(--shw-font-size-lg); }
.shw-calendar__time-arrow { color: var(--shw-text-hint); }
</style>
