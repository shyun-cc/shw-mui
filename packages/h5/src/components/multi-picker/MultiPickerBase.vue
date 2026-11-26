<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  createMultiPickerTree, flattenMultiPickerEntries, normalizeMultiPickerValues,
  filterMultiPickerEntries, getMultiPickerState, toggleMultiPickerValues, getMultiPickerResult,
  type MultiPickerEntry,
} from '@shwkj/shw-mui-core'
import type { MultiPickerProps } from './types'
import type { MultiPickerResult } from '@shwkj/shw-mui-core'
import ShwPopup from '../popup/Popup.vue'
import ShwInput from '../input/Input.vue'
import ShwIcon from '../icon/Icon.vue'
import ShwButton from '../button/Button.vue'
import ShwLoading from '../loading/Loading.vue'

const props = withDefaults(defineProps<MultiPickerProps & { tree?: boolean }>(), {
  modelValue: () => [], options: () => [], labelKey: 'name', subLabelKey: '',
  title: '请选择', label: '', labelInline: false, placeholder: '请选择', displayMode: 'count',
  searchable: true, disabled: false, loading: false, showSelectAll: true,
  emptyText: '暂无数据', noMatchText: '无匹配结果', showCancel: true,
  cancelText: '取消', confirmText: '确定', safeAreaInsetBottom: false, zIndex: 100, tree: false,
})
const emit = defineEmits<{ 'update:modelValue': [values: (string | number)[]]; change: [result: MultiPickerResult]; cancel: [] }>()
type Id = string | number
const show = ref(false)
const keyword = ref('')
const reviewKeyword = ref('')
const reviewing = ref(false)
const pathIds = ref<Id[]>([])
const draft = ref<Id[]>([])
const listElement = ref<HTMLElement>()
let savedScroll = 0
let pointerStart: { x: number; y: number; scroll: number } | null = null
let dragged = false
const entries = computed(() => createMultiPickerTree(props.options, { tree: props.tree, labelKey: props.labelKey, subLabelKey: props.subLabelKey }))
const flat = computed(() => flattenMultiPickerEntries(entries.value))
const leaves = computed(() => flat.value.filter(entry => !entry.branch))
const selected = computed(() => getMultiPickerResult(props.modelValue, entries.value))
const selectedEntries = computed(() => leaves.value.filter(entry => selected.value.values.includes(entry.id)))
const draftResult = computed(() => getMultiPickerResult(draft.value, entries.value))
const draftEntries = computed(() => leaves.value.filter(entry => draftResult.value.values.includes(entry.id)))
const breadcrumbs = computed(() => {
  const result: MultiPickerEntry[] = []
  let level = entries.value
  for (const id of pathIds.value) {
    const entry = level.find(item => item.id === id && item.children.length)
    if (!entry) break
    result.push(entry)
    level = entry.children
  }
  return result
})
const levelEntries = computed(() => breadcrumbs.value[breadcrumbs.value.length - 1]?.children ?? entries.value)
const searching = computed(() => !!keyword.value.trim())
const list = computed(() => reviewing.value
  ? filterMultiPickerEntries(draftEntries.value, reviewKeyword.value)
  : searching.value
    ? filterMultiPickerEntries(props.tree ? leaves.value : entries.value, keyword.value)
    : levelEntries.value)
const scope = computed(() => [...new Set((searching.value ? list.value : levelEntries.value).flatMap(entry => entry.leafIds))])
const scopeState = computed(() => getMultiPickerState(scope.value, draftResult.value.values))
const blocked = computed(() => props.disabled || props.loading)
const emptyTip = computed(() => (reviewing.value ? draftEntries.value.length : leaves.value.length)
  && (reviewing.value ? reviewKeyword.value.trim() : searching.value) ? props.noMatchText : props.emptyText)
function idsFor(entry: MultiPickerEntry): Id[] { return entry.leafIds }
function stateFor(entry: MultiPickerEntry) {
  return !entry.branch && entry.disabled
    ? draftResult.value.values.includes(entry.id) ? 'all' : 'none'
    : getMultiPickerState(idsFor(entry), draftResult.value.values)
}
function reset() { keyword.value = ''; reviewKeyword.value = ''; reviewing.value = false; pathIds.value = []; savedScroll = 0 }
function open() {
  if (props.disabled || dragged) return
  reset()
  draft.value = normalizeMultiPickerValues(props.modelValue, entries.value)
  show.value = true
  nextTick(() => { if (listElement.value) listElement.value.scrollTop = 0 })
}
function cancel() { show.value = false; draft.value = []; reset(); emit('cancel') }
function popupVisibility(value: boolean) { if (!value && show.value) cancel() }
function confirm() {
  if (blocked.value) return
  const result = getMultiPickerResult(draft.value, entries.value)
  emit('update:modelValue', result.values)
  emit('change', result)
  show.value = false
  draft.value = []
  reset()
}
function toggle(entry: MultiPickerEntry) {
  if (blocked.value || entry.disabled || !entry.leafIds.length) return
  draft.value = toggleMultiPickerValues(draftResult.value.values, idsFor(entry))
}
function toggleAll() {
  if (blocked.value || !scope.value.length) return
  draft.value = toggleMultiPickerValues(draftResult.value.values, scope.value)
}
function navigate(entry: MultiPickerEntry) {
  pathIds.value = [...entry.pathIds]
  nextTick(() => { if (listElement.value) listElement.value.scrollTop = 0 })
}
function breadcrumb(index: number) {
  pathIds.value = pathIds.value.slice(0, index)
  nextTick(() => { if (listElement.value) listElement.value.scrollTop = 0 })
}
function review() {
  savedScroll = listElement.value?.scrollTop ?? 0
  reviewKeyword.value = ''
  reviewing.value = true
  nextTick(() => { if (listElement.value) listElement.value.scrollTop = 0 })
}
function back() {
  reviewing.value = false
  reviewKeyword.value = ''
  nextTick(() => { if (listElement.value) listElement.value.scrollTop = savedScroll })
}
function remove(entry: MultiPickerEntry) {
  if (blocked.value || entry.disabled) return
  draft.value = draftResult.value.values.filter(id => id !== entry.id)
}
function pointerDown(event: PointerEvent) {
  pointerStart = { x: event.clientX, y: event.clientY, scroll: (event.currentTarget as HTMLElement).scrollLeft }
  dragged = false
}
function pointerMove(event: PointerEvent) {
  if (pointerStart && (Math.abs(event.clientX - pointerStart.x) > 5 || Math.abs(event.clientY - pointerStart.y) > 5)) dragged = true
}
function pointerEnd(event: PointerEvent) {
  if (pointerStart && Math.abs((event.currentTarget as HTMLElement).scrollLeft - pointerStart.scroll) > 2) dragged = true
  pointerStart = null
}
watch(keyword, () => { if (!reviewing.value && listElement.value) listElement.value.scrollTop = 0 })
</script>

<template>
  <div :class="['shw-multi-picker', tree ? 'shw-tree-picker' : '', { 'shw-multi-picker--inline': labelInline, 'shw-multi-picker--disabled': disabled }]">
    <div v-if="label && !labelInline" class="shw-multi-picker__label">{{ label }}</div>
    <div class="shw-multi-picker__trigger" role="button" :tabindex="disabled ? -1 : 0" :aria-disabled="disabled" :aria-label="`${label || title}，${selected.values.length ? `已选 ${selected.values.length} 项` : placeholder}`" aria-haspopup="dialog" :aria-expanded="show" @pointerdown="dragged = false" @click="open" @keydown.enter.prevent="dragged = false; open()" @keydown.space.prevent="dragged = false; open()">
      <span v-if="label && labelInline" class="shw-multi-picker__inline-label">{{ label }}</span>
      <span v-if="!selected.values.length" class="shw-multi-picker__placeholder">{{ placeholder }}</span>
      <template v-else>
        <span v-if="displayMode === 'tags'" class="shw-multi-picker__tags-mask">
          <span class="shw-multi-picker__tags" @pointerdown="pointerDown" @pointermove="pointerMove" @pointerup="pointerEnd" @pointercancel="pointerEnd">
            <span v-for="entry in selectedEntries" :key="entry.id" class="shw-multi-picker__tag">
              <template v-if="tree"><template v-for="(part, index) in entry.path" :key="index"><ShwIcon v-if="index" name="arrow-right" class="shw-multi-picker__path-arrow" /><span :class="{ 'shw-multi-picker__parent': index < entry.path.length - 1 }">{{ part }}</span></template></template>
              <template v-else>{{ entry.label }}</template>
            </span>
          </span>
        </span>
        <span :class="['shw-multi-picker__count', { 'shw-multi-picker__count--fill': displayMode === 'count' }]">已选 {{ selected.values.length }} 项</span>
      </template>
      <ShwIcon name="arrow-right" class="shw-multi-picker__arrow" />
    </div>
    <ShwPopup :show="show" position="bottom" round :z-index="zIndex" :safe-area-inset-bottom="safeAreaInsetBottom" custom-style="--shw-surface: var(--shw-surface-elevated)" @update:show="popupVisibility">
      <div class="shw-multi-picker__panel" @keydown.esc.stop.prevent="cancel">
        <div class="shw-multi-picker__head"><button v-if="reviewing" type="button" class="shw-multi-picker__back shw-multi-picker__text-button" @click="back">返回</button><span>{{ reviewing ? `已选 ${draftResult.values.length} 项` : title }}</span></div>
        <div v-if="searchable" class="shw-multi-picker__search"><ShwInput v-if="reviewing" v-model="reviewKeyword" left-icon="search" clear-icon="close" placeholder="搜索已选" clearable /><ShwInput v-else v-model="keyword" left-icon="search" clear-icon="close" placeholder="搜索" clearable /></div>
        <div v-if="tree && !reviewing && !searching" class="shw-multi-picker__breadcrumbs"><button type="button" class="shw-multi-picker__text-button" @click="breadcrumb(0)">全部</button><template v-for="(entry, index) in breadcrumbs" :key="entry.id"><ShwIcon name="arrow-right" /><button type="button" class="shw-multi-picker__text-button" @click="breadcrumb(index + 1)">{{ entry.label }}</button></template></div>
        <div v-if="showSelectAll && !reviewing" class="shw-multi-picker__scope"><button type="button" class="shw-multi-picker__choice" role="checkbox" :aria-checked="scopeState === 'some' ? 'mixed' : scopeState === 'all'" :disabled="blocked || !scope.length" @click="toggleAll"><span :class="['shw-multi-picker__mark', { 'shw-multi-picker__mark--active': scopeState !== 'none' }]" aria-hidden="true"><span v-if="scopeState === 'some'" class="shw-multi-picker__partial" /><ShwIcon v-else-if="scopeState === 'all'" name="check" /></span><span>{{ searching ? '全选搜索结果' : tree ? '当前分类全选' : '全选' }}</span></button><span class="shw-multi-picker__scope-count">{{ scope.filter(id => draftResult.values.includes(id)).length }} / {{ scope.length }}</span></div>
        <div ref="listElement" class="shw-multi-picker__list" :aria-busy="loading">
          <div v-if="loading" class="shw-multi-picker__empty" role="status"><ShwLoading /><span>加载中</span></div>
          <template v-else>
            <div v-for="entry in list" :key="entry.id" :class="['shw-multi-picker__row', { 'shw-multi-picker__row--active': !reviewing && stateFor(entry) !== 'none', 'shw-multi-picker__row--disabled': entry.disabled }]" @click="!reviewing && toggle(entry)">
              <template v-if="reviewing"><div class="shw-multi-picker__option-text"><div>{{ entry.label }}</div><div v-if="entry.subLabel" class="shw-multi-picker__sub">{{ entry.subLabel }}</div><div v-if="tree && entry.path.length > 1" class="shw-multi-picker__sub">{{ entry.path.slice(0, -1).join(' / ') }}</div></div><button type="button" class="shw-multi-picker__text-button" :disabled="blocked || entry.disabled" :aria-label="`移除 ${entry.path.join(' / ')}`" @click="remove(entry)">移除</button></template>
              <template v-else><button type="button" class="shw-multi-picker__choice shw-multi-picker__option" role="checkbox" :aria-checked="stateFor(entry) === 'some' ? 'mixed' : stateFor(entry) === 'all'" :disabled="blocked || entry.disabled || !entry.leafIds.length" @click.stop="toggle(entry)"><span :class="['shw-multi-picker__mark', { 'shw-multi-picker__mark--active': stateFor(entry) !== 'none' }]" aria-hidden="true"><span v-if="stateFor(entry) === 'some'" class="shw-multi-picker__partial" /><ShwIcon v-else-if="stateFor(entry) === 'all'" name="check" /></span><span class="shw-multi-picker__option-text"><span>{{ entry.label }}</span><span v-if="entry.subLabel" class="shw-multi-picker__sub">{{ entry.subLabel }}</span><span v-if="tree && searching && entry.path.length > 1" class="shw-multi-picker__sub">{{ entry.path.join(' / ') }}</span></span></button><button v-if="entry.children.length" type="button" class="shw-multi-picker__navigate shw-multi-picker__text-button" :aria-label="`查看 ${entry.label} 下级`" @click.stop="navigate(entry)">下级<ShwIcon name="arrow-right" /></button></template>
            </div>
            <div v-if="!list.length" class="shw-multi-picker__empty" role="status">{{ emptyTip }}</div>
          </template>
        </div>
        <div class="shw-multi-picker__summary"><span>已选 {{ draftResult.values.length }} 项</span><button v-if="!reviewing" type="button" class="shw-multi-picker__text-button" @click="review">查看已选<ShwIcon name="arrow-right" /></button></div>
        <div class="shw-multi-picker__footer"><ShwButton v-if="showCancel" class="shw-multi-picker__btn shw-multi-picker__btn--cancel" :text="cancelText" @click="cancel" /><ShwButton class="shw-multi-picker__btn" type="primary" :text="`${confirmText} (${draftResult.values.length})`" :disabled="blocked" @click="confirm" /></div>
      </div>
    </ShwPopup>
  </div>
</template>

<style>
.shw-multi-picker { min-width: 0; color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-multi-picker__label { padding: 0 var(--shw-space-xxs) var(--shw-space-xs); color: var(--shw-text-secondary); font-size: var(--shw-picker-label-font-size, var(--shw-font-size-md)); line-height: var(--shw-picker-label-line-height, calc(var(--shw-space) * 5)); }
.shw-multi-picker__trigger { display: flex; align-items: center; gap: var(--shw-space-sm); min-width: 0; min-height: var(--shw-picker-height, calc(var(--shw-space) * 10)); box-sizing: border-box; padding: 0 var(--shw-field-padding, var(--shw-space-lg)); border: var(--shw-picker-border, none); border-radius: var(--shw-field-radius, var(--shw-radius)); background: var(--shw-field-bg); box-shadow: var(--shw-field-shadow, var(--shw-shadow-elevated)); cursor: pointer; }
.shw-multi-picker__inline-label, .shw-multi-picker__count, .shw-multi-picker__arrow { flex: none; white-space: nowrap; }
.shw-multi-picker__placeholder, .shw-multi-picker__count--fill { flex: 1; min-width: 0; }
.shw-multi-picker--inline .shw-multi-picker__placeholder, .shw-multi-picker--inline .shw-multi-picker__count--fill { text-align: right; }
.shw-multi-picker__placeholder, .shw-multi-picker__arrow { color: var(--shw-text-hint); }
.shw-multi-picker__tags-mask { flex: 1; min-width: 0; overflow: hidden; mask-image: linear-gradient(to right, var(--shw-text-primary) calc(100% - var(--shw-space-md)), transparent); -webkit-mask-image: linear-gradient(to right, var(--shw-text-primary) calc(100% - var(--shw-space-md)), transparent); }
.shw-multi-picker__tags { display: flex; gap: var(--shw-space-xs); overflow-x: auto; white-space: nowrap; scrollbar-width: none; padding: var(--shw-space-xs) var(--shw-space-md) var(--shw-space-xs) 0; -webkit-overflow-scrolling: touch; }
.shw-multi-picker__tags::-webkit-scrollbar { display: none; }
.shw-multi-picker__tag { display: inline-flex; align-items: center; flex: none; padding: var(--shw-space-xs) calc(var(--shw-space) * 2.5); border-radius: var(--shw-radius-sm); background: var(--shw-primary-light); color: var(--shw-multi-picker-tag-color, var(--shw-primary)); font-size: var(--shw-font-size-sm); }
.shw-multi-picker__parent { color: var(--shw-text-secondary); }
.shw-multi-picker__path-arrow { margin: 0 var(--shw-space-xxs); color: var(--shw-text-secondary); }
.shw-multi-picker--disabled .shw-multi-picker__trigger { background: var(--shw-picker-disabled-bg, var(--shw-bg-disabled)); box-shadow: none; cursor: not-allowed; }
.shw-multi-picker--disabled .shw-multi-picker__trigger, .shw-multi-picker--disabled .shw-multi-picker__trigger * { color: var(--shw-picker-disabled-color, var(--shw-text-disabled)); }
.shw-multi-picker__panel { display: flex; flex-direction: column; height: 70vh; max-height: 70vh; color: var(--shw-text-primary); }
.shw-multi-picker__head { position: relative; flex: none; padding: var(--shw-space-lg); border-bottom: 1px solid var(--shw-border); text-align: center; font-size: calc(var(--shw-font-size-md) + 1px); font-weight: var(--shw-font-weight-medium); }
.shw-multi-picker__back { position: absolute; left: var(--shw-space-md); top: 50%; transform: translateY(-50%); }
.shw-multi-picker__search { flex: none; padding: calc(var(--shw-space) * 2.5) var(--shw-space-md); border-bottom: 1px solid var(--shw-border); --shw-input-height: calc(var(--shw-control-height-sm) + var(--shw-space-xs)); --shw-field-padding: var(--shw-space-md); --shw-field-bg: var(--shw-bg-tertiary); --shw-field-radius: var(--shw-space-sm); --shw-field-shadow: none; --shw-input-card-padding-y: 0; --shw-input-line-height: 0; }
.shw-multi-picker__breadcrumbs { display: flex; align-items: center; flex: none; gap: var(--shw-space-xs); padding: var(--shw-space-xs) var(--shw-space-md); overflow-x: auto; white-space: nowrap; border-bottom: 1px solid var(--shw-border); }
.shw-multi-picker__scope, .shw-multi-picker__summary { display: flex; align-items: center; justify-content: space-between; flex: none; padding: var(--shw-space-sm) var(--shw-space-lg); border-bottom: 1px solid var(--shw-border); }
.shw-multi-picker__scope-count { flex: none; color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
.shw-multi-picker__list { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.shw-multi-picker__row { display: flex; align-items: center; min-height: var(--shw-control-height-lg); padding: 0 var(--shw-space-lg); border-bottom: 1px solid var(--shw-border); }
.shw-multi-picker__row--active { background: var(--shw-primary-light); }
.shw-multi-picker__row--disabled { color: var(--shw-text-disabled); }
.shw-multi-picker__option { flex: 1; min-width: 0; align-self: stretch; }
.shw-multi-picker__choice { display: inline-flex; align-items: center; gap: var(--shw-space-sm); min-width: 0; padding: 0; margin: 0; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.shw-multi-picker__choice:disabled { color: var(--shw-text-disabled); cursor: not-allowed; }
.shw-multi-picker__option { padding: var(--shw-space-md) 0; }
.shw-multi-picker__mark { display: inline-flex; align-items: center; justify-content: center; flex: none; box-sizing: border-box; width: calc(var(--shw-font-size-md) * 1.3); height: calc(var(--shw-font-size-md) * 1.3); border: 1px solid var(--shw-text-disabled); border-radius: var(--shw-radius-sm); background: var(--shw-surface); color: var(--shw-text-on-primary); }
.shw-multi-picker__mark--active { border-color: var(--shw-primary); background: var(--shw-primary); }
.shw-multi-picker__partial { width: 60%; height: var(--shw-space-xxs); border-radius: var(--shw-radius-round); background: var(--shw-text-on-primary); }
.shw-multi-picker__option-text { display: block; flex: 1; min-width: 0; overflow-wrap: anywhere; }
.shw-multi-picker__sub { display: block; color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); margin-top: var(--shw-space-xxs); }
.shw-multi-picker__row--disabled .shw-multi-picker__sub { color: var(--shw-text-disabled); }
.shw-multi-picker__text-button { display: inline-flex; align-items: center; justify-content: center; flex: none; min-height: var(--shw-control-height-sm); border: 0; padding: 0 var(--shw-space-xs); background: transparent; color: var(--shw-primary); font: inherit; cursor: pointer; }
.shw-multi-picker__text-button:disabled { color: var(--shw-text-disabled); cursor: not-allowed; }
.shw-multi-picker__navigate { align-self: stretch; padding-left: var(--shw-space-md); }
.shw-multi-picker__empty { display: flex; align-items: center; justify-content: center; gap: var(--shw-space-sm); padding: calc(var(--shw-space) * 10) var(--shw-space-lg); color: var(--shw-text-hint); }
.shw-multi-picker__summary { border-bottom: 0; border-top: 1px solid var(--shw-border); font-size: var(--shw-font-size-sm); }
.shw-multi-picker__footer { display: flex; flex: none; gap: var(--shw-picker-footer-gap, calc(var(--shw-space) * 2.5)); padding: var(--shw-picker-footer-padding, calc(var(--shw-space) * 2.5) var(--shw-space-md)); border-top: 1px solid var(--shw-border); --shw-button-disabled-blend-text: var(--shw-text-on-primary); }
.shw-multi-picker__btn.shw-multi-picker__btn.shw-multi-picker__btn { flex: 1; height: calc(var(--shw-space) * 10.5); padding: 0; border: 0; border-radius: var(--shw-radius-round); font-size: calc(var(--shw-font-size-md) + 1px); font-weight: var(--shw-font-weight-medium); line-height: normal; }
.shw-multi-picker__btn--cancel.shw-multi-picker__btn--cancel.shw-multi-picker__btn--cancel { background: var(--shw-bg-secondary); color: var(--shw-text-secondary); }
</style>
