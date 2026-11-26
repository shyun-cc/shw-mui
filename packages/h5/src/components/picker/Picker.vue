<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { resolvePicker, type PickerFieldNames, type PickerOption, type PickerResult } from '@shwkj/shw-mui-core'
import ShwLoading from '../loading/Loading.vue'

const props = withDefaults(
  defineProps<{
    optionMarquee?: boolean
    columns?: unknown[]
    modelValue?: (string | number)[]
    title?: string
    showToolbar?: boolean
    cancelButtonText?: string
    confirmButtonText?: string
    loading?: boolean
    readonly?: boolean
    visibleOptionNum?: number
    columnLabels?: string[]
    fieldNames?: PickerFieldNames
  }>(),
  {
    optionMarquee: false, columns: () => [], modelValue: () => [], title: '', showToolbar: true, cancelButtonText: '取消',
    confirmButtonText: '确认', loading: false, readonly: false, visibleOptionNum: 5, columnLabels: () => [], fieldNames: () => ({}),
  },
)
const emit = defineEmits<{
  'update:modelValue': [v: (string | number)[]]
  change: [r: PickerResult & { columnIndex: number }]
  confirm: [r: PickerResult]
  cancel: [r: PickerResult]
}>()

const state = ref(resolvePicker(props.columns, props.modelValue, props.fieldNames))
const cols = computed<PickerOption[][]>(() => state.value.columns)
const colEls = ref<HTMLElement[]>([])
const pad = computed(() => (props.visibleOptionNum - 1) / 2)

function itemHeight(el: HTMLElement) {
  return (el.querySelector('.shw-picker__option') as HTMLElement | null)?.offsetHeight || 1
}
function syncScroll(smooth = false) {
  nextTick(() =>
    colEls.value.forEach((el, c) => {
      if (!el) return
      const top = state.value.result.selectedIndexes[c] * itemHeight(el)
      if (Math.abs(el.scrollTop - top) > 1) el.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
    }),
  )
}
watch(
  () => [props.columns, props.modelValue, props.fieldNames],
  () => {
    const next = resolvePicker(props.columns, props.modelValue, props.fieldNames)
    if (JSON.stringify(next.result.selectedValues) === JSON.stringify(state.value.result.selectedValues) && next.columns.length === cols.value.length && JSON.stringify(props.columns) === JSON.stringify(lastColumns)) return
    lastColumns = props.columns
    state.value = next
    syncScroll()
  },
  { deep: true },
)
let lastColumns: unknown[] = props.columns
let resizeObserver: ResizeObserver | undefined
function measureLabels() {
  colEls.value.forEach((column) => {
    column?.querySelectorAll<HTMLElement>('.shw-picker__label-window').forEach((box) => {
      const label = box.firstElementChild as HTMLElement
      const distance = Math.ceil(label.getBoundingClientRect().width - box.clientWidth)
      const overflow = props.optionMarquee && box.clientWidth > 0 && distance > 1
      box.classList.toggle('shw-picker__label-window--overflow', overflow)
      label.classList.toggle('shw-picker__label--moving', overflow)
      label.style.setProperty('--shw-picker-travel', `-${Math.max(0, distance)}px`)
      label.style.setProperty('--shw-picker-duration', `${Math.max(4, distance / 24 / 0.3)}s`)
    })
  })
}
watch([state, () => props.optionMarquee], () => nextTick(() => {
  colEls.value.forEach((el) => { if (el) resizeObserver?.observe(el) })
  measureLabels()
}), { deep: true })
onMounted(() => {
  syncScroll()
  resizeObserver = new ResizeObserver(measureLabels)
  colEls.value.forEach((el) => { if (el) resizeObserver?.observe(el) })
  measureLabels()
})
onBeforeUnmount(() => { resizeObserver?.disconnect(); timers.forEach(clearTimeout) })

function select(column: number, index: number) {
  if (props.readonly || props.loading) return syncScroll(true)
  const prev = state.value.result.selectedValues
  state.value = resolvePicker(props.columns, prev, props.fieldNames, { column, index })
  syncScroll(true)
  const r = state.value.result
  if (JSON.stringify(r.selectedValues) !== JSON.stringify(prev)) {
    emit('update:modelValue', r.selectedValues)
    emit('change', { ...r, columnIndex: column })
  }
}
const timers: number[] = []
function onScroll(column: number) {
  clearTimeout(timers[column])
  timers[column] = window.setTimeout(() => {
    const el = colEls.value[column]
    if (!el) return
    const idx = Math.round(el.scrollTop / itemHeight(el))
    if (idx !== state.value.result.selectedIndexes[column]) select(column, idx)
    else syncScroll(true)
  }, 120)
}
function onKeydown(event: KeyboardEvent, column: number) {
  const current = state.value.result.selectedIndexes[column]
  const options = cols.value[column] ?? []
  const forward = event.key === 'ArrowDown' || event.key === 'Home'
  const backward = event.key === 'ArrowUp' || event.key === 'End'
  if (!forward && !backward) return
  event.preventDefault()
  const step = forward ? 1 : -1
  const start = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : current + step
  for (let i = start; i >= 0 && i < options.length; i += step) {
    if (!options[i].disabled) { select(column, i); return }
  }
}
defineExpose({ getSelected: () => state.value.result })
</script>

<template>
  <div class="shw-picker">
    <div v-if="showToolbar" class="shw-picker__toolbar">
      <button class="shw-picker__cancel" type="button" @click="emit('cancel', state.result)">{{ cancelButtonText }}</button>
      <div class="shw-picker__title"><slot name="title">{{ title }}</slot></div>
      <button class="shw-picker__confirm" type="button" @click="emit('confirm', state.result)">{{ confirmButtonText }}</button>
    </div>
    <div class="shw-picker__columns" :style="{ '--shw-picker-rows': visibleOptionNum, '--shw-picker-pad': pad }">
      <div
        v-for="(col, c) in cols" :key="c" :ref="(el) => (colEls[c] = el as HTMLElement)"
        :class="['shw-picker__column', { 'shw-picker__column--locked': readonly || loading }]" role="listbox" tabindex="0"
        :aria-label="columnLabels[c] || `第${c + 1}列`" @scroll="onScroll(c)" @keydown="onKeydown($event, c)"
      >
        <div
          v-for="(opt, i) in col" :key="String(opt.value)"
          :class="['shw-picker__option', { 'shw-picker__option--selected': i === state.result.selectedIndexes[c], 'shw-picker__option--disabled': opt.disabled }]"
          role="option" :aria-selected="i === state.result.selectedIndexes[c]" :aria-disabled="!!opt.disabled"
          @click="!opt.disabled && select(c, i)"
        ><span class="shw-picker__label-window"><span class="shw-picker__label">{{ opt.text }}</span></span></div>
      </div>
      <div class="shw-picker__frame" />
      <div v-if="loading" class="shw-picker__loading"><ShwLoading /></div>
    </div>
  </div>
</template>

<style>
.shw-picker { background: var(--shw-surface); user-select: none; }
.shw-picker__toolbar { display: flex; align-items: center; height: var(--shw-control-height-md); }
.shw-picker__cancel, .shw-picker__confirm { height: 100%; padding: 0 var(--shw-space-lg); border: 0; background: transparent; font-size: var(--shw-font-size-md); cursor: pointer; }
.shw-picker__cancel { color: var(--shw-text-secondary); }
.shw-picker__confirm { color: var(--shw-primary); }
.shw-picker__title { flex: 1; overflow: hidden; text-align: center; white-space: nowrap; text-overflow: ellipsis; color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-medium); }
.shw-picker__columns { position: relative; display: flex; height: calc(var(--shw-control-height-md) * var(--shw-picker-rows)); }
.shw-picker__column {
  flex: 1; min-width: 0; height: 100%; overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: none;
  padding: calc(var(--shw-control-height-md) * var(--shw-picker-pad)) 0; box-sizing: border-box;
}
.shw-picker__column::-webkit-scrollbar { display: none; }
.shw-picker__column--locked { overflow: hidden; }
.shw-picker__option {
  display: flex; align-items: center; justify-content: center; height: var(--shw-control-height-md); padding: 0 var(--shw-space-xs);
  scroll-snap-align: center; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); cursor: pointer;
}
.shw-picker__option--selected { font-weight: var(--shw-font-weight-bold); }
.shw-picker__option--disabled { color: var(--shw-text-disabled); cursor: not-allowed; }
.shw-picker__frame {
  position: absolute; top: 50%; left: 0; right: 0; height: var(--shw-control-height-md); transform: translateY(-50%); pointer-events: none;
  border-top: 1px solid var(--shw-border); border-bottom: 1px solid var(--shw-border);
}
/* 选中行双分隔线（选中框 + 列容器伪元素）；上下两段由 surface 渐隐到透明的遮罩，选中行不遮 */
.shw-picker__columns::before {
  content: ''; position: absolute; top: 50%; z-index: 2; width: 100%; height: var(--shw-control-height-md); pointer-events: none;
  border-top: 1px solid var(--shw-border); border-bottom: 1px solid var(--shw-border); transform: translateY(-50%); box-sizing: border-box;
}
.shw-picker__columns::after {
  content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 1; pointer-events: none;
  background-image: linear-gradient(180deg, var(--shw-surface), transparent), linear-gradient(0deg, var(--shw-surface), transparent);
  background-position: top, bottom; background-repeat: no-repeat;
  background-size: 100% calc(var(--shw-control-height-md) * var(--shw-picker-pad));
}
.shw-picker__loading { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 3; display: flex; align-items: center; justify-content: center; background: var(--shw-surface); opacity: 0.9; }

.shw-picker__label-window { display: flex; justify-content: center; width: 100%; min-width: 0; overflow: hidden; }
.shw-picker__label-window--overflow { justify-content: flex-start; }
.shw-picker__label { flex: none; white-space: nowrap; }
.shw-picker__label--moving { animation: shw-picker-marquee var(--shw-picker-duration) linear infinite; }
@keyframes shw-picker-marquee {
  0%, 15%, 95%, 100% { transform: translateX(0); }
  45%, 65% { transform: translateX(var(--shw-picker-travel)); }
}
</style>
