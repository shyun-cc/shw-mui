<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { defaultRangePresets, selectRange, type DateRange, type DateRangePreset } from '@shwkj/shw-mui-core'
import { type CalendarDayInfo, type CalendarFormatter, rangeHasDisabledDate } from '@shwkj/shw-mui-core'
import { showToast } from '../feedback'
import ShwPopup from '../popup/Popup.vue'
import ShwIcon from '../icon/Icon.vue'
import ShwButton from '../button/Button.vue'
import ShwCalendarPanel from '../calendar-panel/CalendarPanel.vue'

const props = withDefaults(
  defineProps<{
    show?: boolean; trigger?: 'default' | 'none'; modelValue?: DateRange; title?: string; label?: string; labelInline?: boolean
    startPlaceholder?: string; endPlaceholder?: string; separator?: string; showPresets?: boolean; presets?: DateRangePreset[]
    dayInfo?: Record<string, CalendarDayInfo>; formatter?: CalendarFormatter; rangeStartText?: string; rangeEndText?: string; minDate?: string; maxDate?: string; clearable?: boolean; disabled?: boolean; arrowIcon?: string; zIndex?: number
  }>(),
  {
    show: undefined, trigger: 'default', modelValue: () => ({ start: '', end: '' }), title: '选择日期', label: '', labelInline: false,
    startPlaceholder: '开始日期', endPlaceholder: '结束日期', separator: '—', showPresets: true, presets: () => [],
    dayInfo: () => ({}), rangeStartText: '', rangeEndText: '', minDate: '', maxDate: '', clearable: false, disabled: false, arrowIcon: 'arrow-right', zIndex: 100,
  },
)
const emit = defineEmits<{ 'update:show': [value: boolean]; 'update:modelValue': [v: DateRange]; change: [v: DateRange] }>()
const innerShow = ref(false)
const show = computed({ get: () => props.show ?? innerShow.value, set: value => { innerShow.value = value; emit('update:show', value) } })
const temp = ref<DateRange>({ start: '', end: '' })
const panel = ref<InstanceType<typeof ShwCalendarPanel>>()
const presetList = computed(() => (props.presets.length ? props.presets : defaultRangePresets()))
const hasValue = computed(() => !!(props.modelValue.start || props.modelValue.end))

watch(show, async (visible) => {
  if (!visible) return
  temp.value = { ...props.modelValue }
  await nextTick()
  if (show.value) panel.value?.reset(temp.value.start)
}, { immediate: true })
function open() { if (!props.disabled) show.value = true }
function close() { show.value = false }
defineExpose({ open, close })
function usePreset(p: DateRangePreset) {
  // 面板停在当前显示月份，不跳到预设起始月
  temp.value = p.getValue()
}
function confirm() {
  if (!temp.value.start || !temp.value.end || props.disabled) return
  if (rangeHasDisabledDate(temp.value, date => !panel.value || panel.value.isDateDisabled(date))) { showToast({ title: '所选区间包含不可用日期' }); return }
  show.value = false
  const v = { ...temp.value }
  emit('update:modelValue', v)
  emit('change', v)
}
function clear() {
  if (props.disabled) return
  const v = { start: '', end: '' }
  emit('update:modelValue', v)
  emit('change', v)
}
</script>

<template>
  <div :class="['shw-list-picker', { 'shw-list-picker--inline': labelInline, 'shw-list-picker--card': true, 'shw-list-picker--disabled': disabled, 'shw-range-calendar': true }]">
    <div v-if="trigger !== 'none' && label && !labelInline" class="shw-list-picker__label">{{ label }}</div>
    <div v-if="trigger !== 'none'" class="shw-list-picker__trigger" @click="open">
      <span v-if="label && labelInline" class="shw-list-picker__inline-label">{{ label }}</span>
      <span class="shw-list-picker__value shw-range-calendar__value">
        <span :class="['shw-range-calendar__part', { 'shw-list-picker__value--placeholder': !modelValue.start }]">{{ modelValue.start || startPlaceholder }}</span>
        <span class="shw-range-calendar__sep">{{ separator }}</span>
        <span :class="['shw-range-calendar__part', { 'shw-list-picker__value--placeholder': !modelValue.end }]">{{ modelValue.end || endPlaceholder }}</span>
      </span>
      <span v-if="clearable && hasValue && !disabled" class="shw-list-picker__icon shw-list-picker__clear" @click.stop="clear"><ShwIcon name="close" /></span>
      <span v-else class="shw-list-picker__icon"><ShwIcon :name="arrowIcon" class="shw-list-picker__arrow" /></span>
    </div>
    <ShwPopup v-model:show="show" position="bottom" round :z-index="zIndex" custom-style="--shw-surface: var(--shw-surface-elevated)">
      <slot name="header" />
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">{{ title }}</div>
        <div v-if="showPresets" class="shw-range-calendar__presets">
          <span v-for="(p, i) in presetList" :key="`${p.label}-${i}`" class="shw-range-calendar__preset" @click="usePreset(p)"><span class="shw-range-calendar__preset-text">{{ p.label }}</span></span>
        </div>
        <ShwCalendarPanel ref="panel" :day-info="dayInfo" :formatter="formatter" :range-start-text="rangeStartText" :range-end-text="rangeEndText" :range-start="temp.start" :range-end="temp.end" :selected="temp.end" :min-date="minDate" :max-date="maxDate" @select="temp = selectRange(temp, $event)" />
        <div class="shw-range-calendar__status">
          <template v-if="!temp.start">请选择开始日期</template>
          <template v-else-if="!temp.end">请选择结束日期</template>
          <template v-else>{{ temp.start }} {{ separator }} {{ temp.end }}</template>
        </div>
        <div class="shw-list-picker__footer">
          <ShwButton class="shw-list-picker__btn shw-list-picker__btn--cancel" text="取消" @click="show = false" />
          <ShwButton class="shw-list-picker__btn" type="primary" text="确定" :disabled="!temp.start || !temp.end" @click="confirm" />
        </div>
      </div>
    </ShwPopup>
  </div>
</template>

<style>
.shw-range-calendar__value { display: flex; align-items: center; gap: var(--shw-range-calendar-gap, var(--shw-space-xs)); }
/* 起止两段默认各占一半、左对齐；--shw-range-calendar-part-flex: none 时按内容宽度 */
.shw-range-calendar__part { flex: var(--shw-range-calendar-part-flex, 1); min-width: 0; text-align: var(--shw-range-calendar-part-align, center); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.shw-range-calendar__sep { flex: none; padding: var(--shw-range-calendar-sep-padding, 0 var(--shw-space-sm)); color: var(--shw-text-hint); }
/* 预设：等分方角块；状态行 */
.shw-range-calendar__presets { display: flex; gap: calc(var(--shw-space) * 1.5); padding: calc(var(--shw-space) * 2.5) var(--shw-space-md) calc(var(--shw-space) * 0.5); }
.shw-range-calendar__preset {
  display: flex; flex: 1; align-items: center; justify-content: center; box-sizing: border-box; min-width: 0; height: calc(var(--shw-space) * 7); padding: 0;
  border: 1px solid var(--shw-border); border-radius: calc(var(--shw-space) * 1.5); background: var(--shw-bg-tertiary); cursor: pointer;
}
.shw-range-calendar__preset-text { overflow: hidden; color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); white-space: nowrap; text-overflow: ellipsis; }
.shw-range-calendar__preset:active { background: var(--shw-primary-light); }
.shw-range-calendar__status { padding: calc(var(--shw-space) * 2.5) var(--shw-space-md); text-align: center; color: var(--shw-text-hint); font-size: calc(var(--shw-font-size-md) - 1px); }
</style>
