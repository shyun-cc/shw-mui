<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  calendarWeekdays, clampCalendarNav, calendarNavAvailable, canNavigateCalendar, buildCells, initialNav, navDrill, navNext, navPick, navPrev, navTitle,
  decorateCalendarDay, type CalendarDayInfo, type CalendarFormatter, type CalendarCellView, type CalendarNavState, type YearMonth,
} from '@shwkj/shw-mui-core'
import ShwIcon from '../icon/Icon.vue'

const props = withDefaults(
  defineProps<{ readonly?: boolean; firstDayOfWeek?: number; disableDrill?: boolean; month?: YearMonth | null; selected?: string; rangeStart?: string; rangeEnd?: string; minDate?: string; maxDate?: string; dayInfo?: Record<string, CalendarDayInfo>; formatter?: CalendarFormatter; rangeStartText?: string; rangeEndText?: string }>(),
  { readonly: false, firstDayOfWeek: 1, disableDrill: false, month: null, selected: '', rangeStart: '', rangeEnd: '', minDate: '', maxDate: '', dayInfo: () => ({}), rangeStartText: '', rangeEndText: '' },
)
const emit = defineEmits<{ monthChange: [month: YearMonth]; select: [date: string] }>()

function initial(): CalendarNavState {
  const s = initialNav(props.selected || props.rangeStart)
  return clampCalendarNav(props.month ? { ...s, ym: props.month } : s, props)
}
const nav = ref<CalendarNavState>(initial())
let lastDateMonth = { ...nav.value.ym }
function resetNav(state: CalendarNavState) { nav.value = clampCalendarNav(state, props); lastDateMonth = { ...nav.value.ym } }
watch(() => props.month, m => { if (m) resetNav({ ...nav.value, mode: 'date', ym: m }) })
watch(() => [props.minDate, props.maxDate], () => resetNav({ ...nav.value, mode: 'date' }))
watch(() => props.disableDrill, value => { if (value) resetNav({ ...nav.value, mode: 'date' }) })
const weekdays = computed(() => calendarWeekdays(props.firstDayOfWeek))
const canPrev = computed(() => canNavigateCalendar(nav.value, -1, props)), canNext = computed(() => canNavigateCalendar(nav.value, 1, props))
function go(next: CalendarNavState) {
 if (!calendarNavAvailable(next, props)) return
 nav.value = next
 if (next.mode === 'date' && (next.ym.year !== lastDateMonth.year || next.ym.month !== lastDateMonth.month)) { lastDateMonth = { ...next.ym }; emit('monthChange', { ...next.ym }) }
}
function drill() { if (!props.disableDrill) go(navDrill(nav.value)) }

const title = computed(() => navTitle(nav.value))

function formatCell(cell: CalendarCellView, dateMode: boolean) {
 const day = decorateCalendarDay(cell, dateMode ? props.dayInfo[String(cell.value)] : {}, dateMode ? props : {})
 if (!dateMode || !props.formatter) return day
 const result = props.formatter(day)
 return decorateCalendarDay(cell, { ...day, ...(result ?? {}) })
}
const cells = computed(() => buildCells(nav.value, props).map(cell => formatCell(cell, nav.value.mode === 'date')))
function isDateDisabled(date: string) {
 const cell = buildCells(initialNav(date), props).find(cell => cell.value === date)
 return !cell || formatCell(cell, true).disabled
}


function onCell(c: CalendarCellView) {
  if (c.disabled) return
  if (nav.value.mode === 'date') { if (!props.readonly) emit('select', String(c.value)) }
  else go(navPick(nav.value, Number(c.value)))
}
/** 供外层（Calendar 打开时）重置到指定日期所在月 */
defineExpose({ isDateDisabled, reset: (focus: string) => resetNav(props.month ? { ...initialNav(focus), ym: props.month } : initialNav(focus)) })
</script>

<template>
  <div :class="['shw-calendar-panel', { 'shw-calendar-panel--readonly': readonly }]">
    <div class="shw-calendar-panel__nav">
      <span :class="['shw-calendar-panel__nav-btn', { 'shw-calendar-panel__nav-btn--disabled': !canPrev }]" :aria-disabled="!canPrev" @click="canPrev && go(navPrev(nav))"><ShwIcon name="arrow-left" /></span>
      <span :class="['shw-calendar-panel__title', { 'shw-calendar-panel__title--end': nav.mode === 'century' || disableDrill }]" @click="drill">{{ title }}</span>
      <span :class="['shw-calendar-panel__nav-btn', { 'shw-calendar-panel__nav-btn--disabled': !canNext }]" :aria-disabled="!canNext" @click="canNext && go(navNext(nav))"><ShwIcon name="arrow-right" /></span>
    </div>
    <div v-if="nav.mode === 'date'" class="shw-calendar-panel__weekdays">
      <span v-for="w in weekdays" :key="w" class="shw-calendar-panel__weekday">{{ w }}</span>
    </div>
    <div :class="['shw-calendar-panel__grid', `shw-calendar-panel__grid--${nav.mode}`]">
      <div
        v-for="c in cells" :key="c.key"
        :data-date="c.value" :class="['shw-calendar-panel__cell', c.className, {
          'shw-calendar-panel__cell--info': !!(c.topInfo || c.bottomInfo), 'shw-calendar-panel__cell--disabled': c.disabled, 'shw-calendar-panel__cell--selected': c.selected,
          'shw-calendar-panel__cell--today': c.today, 'shw-calendar-panel__cell--range': c.inRange, 'shw-calendar-panel__cell--outside': c.outside,
        }]"
        @click="onCell(c)"
      ><span v-if="c.topInfo" class="shw-calendar-panel__top-info">{{ c.topInfo }}</span><span class="shw-calendar-panel__label">{{ c.text }}</span><span v-if="c.bottomInfo" class="shw-calendar-panel__bottom-info">{{ c.bottomInfo }}</span></div>
    </div>
    <slot name="legend" />
  </div>
</template>

<style>
.shw-calendar-panel { padding: var(--shw-space-sm) var(--shw-space-md) var(--shw-space-xs); color: var(--shw-text-primary); font-size: var(--shw-font-size-md); user-select: none; }
.shw-calendar-panel__nav { display: flex; align-items: center; justify-content: space-between; padding: var(--shw-space-xs) 0 calc(var(--shw-space) * 2.5); }
.shw-calendar-panel__nav-btn {
  display: flex; align-items: center; justify-content: center; width: calc(var(--shw-space) * 7); height: calc(var(--shw-space) * 7);
  border-radius: var(--shw-radius-round); background: var(--shw-bg-secondary); color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); cursor: pointer;
}
.shw-calendar-panel__title { flex: 1; padding: var(--shw-space-xs) var(--shw-space-md); text-align: center; color: var(--shw-text-primary); font-size: calc(var(--shw-font-size-md) + 1px); font-weight: var(--shw-font-weight-bold); cursor: pointer; }
.shw-calendar-panel__title--end { cursor: default; }
.shw-calendar-panel__weekdays { display: grid; grid-template-columns: repeat(7, 1fr); padding: 0 0 calc(var(--shw-space) * 1.5); color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); text-align: center; }
.shw-calendar-panel__grid { display: grid; grid-template-columns: repeat(7, 1fr); }
.shw-calendar-panel__grid--month, .shw-calendar-panel__grid--decade, .shw-calendar-panel__grid--century { grid-template-columns: repeat(3, 1fr); }
.shw-calendar-panel__cell { display: flex; align-items: center; justify-content: center; padding: var(--shw-space-xs) 0; cursor: pointer; }
.shw-calendar-panel__label { display: flex; align-items: center; justify-content: center; width: calc(var(--shw-space) * 9); height: calc(var(--shw-space) * 9); box-sizing: border-box; border-radius: 50%; font-size: var(--shw-font-size-md); }
.shw-calendar-panel__cell--outside { color: var(--shw-text-disabled); }
.shw-calendar-panel__cell--today .shw-calendar-panel__label { border: 1px solid var(--shw-primary); color: var(--shw-primary); }
.shw-calendar-panel__cell--range .shw-calendar-panel__label { background: var(--shw-primary-light); color: var(--shw-primary); }
.shw-calendar-panel__cell--selected .shw-calendar-panel__label { border: 0; background: var(--shw-primary); color: var(--shw-text-on-primary); font-weight: var(--shw-font-weight-bold); }
.shw-calendar-panel__cell--disabled { color: var(--shw-text-disabled); cursor: not-allowed; }
.shw-calendar-panel__cell--disabled .shw-calendar-panel__label { background: var(--shw-bg-secondary); color: var(--shw-text-disabled); }
/* 年 / 十年 / 世纪视图：格子 50px 高，选中块宽 80%、高 32px、圆角 6px */
.shw-calendar-panel__grid--month .shw-calendar-panel__cell,
.shw-calendar-panel__grid--decade .shw-calendar-panel__cell,
.shw-calendar-panel__grid--century .shw-calendar-panel__cell { height: calc(var(--shw-space) * 12.5); padding: 0; }
.shw-calendar-panel__grid--month .shw-calendar-panel__label,
.shw-calendar-panel__grid--decade .shw-calendar-panel__label,
.shw-calendar-panel__grid--century .shw-calendar-panel__label { width: 80%; height: calc(var(--shw-space) * 8); border-radius: calc(var(--shw-space) * 1.5); }

.shw-calendar-panel__cell--info { flex-direction: column; height: auto; min-height: var(--shw-calendar-day-info-height, calc(var(--shw-control-height-md) + var(--shw-font-size-xs) * 2 + var(--shw-space-xxs) * 2)); }
.shw-calendar-panel__top-info, .shw-calendar-panel__bottom-info { max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: var(--shw-calendar-info-font-size, var(--shw-font-size-xs)); line-height: 1.2; }
.shw-calendar-panel__top-info { color: var(--shw-calendar-top-info-color, var(--shw-text-hint)); }
.shw-calendar-panel__bottom-info { color: var(--shw-calendar-bottom-info-color, var(--shw-primary)); }
.shw-calendar-panel__cell--disabled .shw-calendar-panel__top-info, .shw-calendar-panel__cell--disabled .shw-calendar-panel__bottom-info { color: var(--shw-text-disabled); }

.shw-calendar-panel__nav-btn.shw-calendar-panel__nav-btn--disabled { color: var(--shw-text-disabled); cursor: not-allowed; }
.shw-calendar-panel--readonly .shw-calendar-panel__grid--date .shw-calendar-panel__cell { cursor: default; }
</style>
