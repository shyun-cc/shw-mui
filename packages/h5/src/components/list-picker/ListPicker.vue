<script setup lang="ts">
import { computed, ref } from 'vue'
import { filterItems } from '@shwkj/shw-mui-core'
import ShwPopup from '../popup/Popup.vue'
import ShwInput from '../input/Input.vue'
import ShwIcon from '../icon/Icon.vue'
import ShwButton from '../button/Button.vue'

export interface PickerItem { id: number | string; name: string; icon?: string; [key: string]: unknown }
export interface PickerGroup { title: string; options: PickerItem[] }
type Id = number | string

const props = withDefaults(
  defineProps<{
    modelValue?: Id | null
    options?: PickerItem[]
    groups?: PickerGroup[]
    confirmOnSelect?: boolean
    title?: string
    label?: string
    labelInline?: boolean
    placeholder?: string
    labelKey?: string
    subLabelKey?: string
    searchable?: boolean
    clearable?: boolean
    disabled?: boolean
    arrowIcon?: string
    showAllOption?: boolean
    allLabel?: string
    allValue?: Id
    emptyText?: string
    noMatchText?: string
    showCancel?: boolean
    cancelText?: string
    confirmText?: string
    safeAreaInsetBottom?: boolean
    zIndex?: number
  }>(),
  {
    modelValue: null, groups: () => [], confirmOnSelect: false, options: () => [], title: '请选择', label: '', labelInline: false, placeholder: '请选择',
    labelKey: 'name', subLabelKey: '', searchable: true, clearable: false, disabled: false, arrowIcon: 'arrow-right',
    showAllOption: false, allLabel: '全部', allValue: '', emptyText: '', noMatchText: '', showCancel: true, cancelText: '取消', confirmText: '确定', safeAreaInsetBottom: false, zIndex: 100,
  },
)
const emit = defineEmits<{ 'update:modelValue': [v: Id | null]; change: [item: PickerItem | null]; cancel: [] }>()

const ALL = Symbol('all')
const show = ref(false)
const keyword = ref('')
const draft = ref<Id | null | typeof ALL>(null)
const isAll = (v: unknown) => props.showAllOption && v === props.allValue
const allOptions = computed(() => props.groups.length ? props.groups.flatMap(group => group.options) : props.options)
const selected = computed(() => allOptions.value.find((o) => o.id === props.modelValue) ?? null)
const display = computed(() => (isAll(props.modelValue) ? props.allLabel : selected.value ? String(selected.value[props.labelKey] ?? '') : ''))
// 空态文案：传入 emptyText / noMatchText 优先，否则统一「暂无数据」（#292）
const emptyTip = computed(() => allOptions.value.length
  ? props.noMatchText || '暂无数据'
  : props.emptyText || '暂无数据')
const showClear = computed(() => props.clearable && !!display.value && !isAll(props.modelValue) && !props.disabled)
const list = computed(() => filterItems(allOptions.value, keyword.value, props.labelKey, props.subLabelKey))

const groupList = computed(() => (props.groups.length ? props.groups : [{ title: '', options: props.options }]).map(group => ({ ...group, options: filterItems(group.options, keyword.value, props.labelKey, props.subLabelKey) })).filter(group => group.options.length))
function pick(value: Id | typeof ALL) { if (props.disabled) return; draft.value = value; if (props.confirmOnSelect) confirm() }
function open() {
  if (props.disabled) return
  keyword.value = ''
  draft.value = isAll(props.modelValue) ? ALL : props.modelValue
  show.value = true
}
function confirm() {
  if (props.disabled || draft.value == null) return
  show.value = false
  if (draft.value === ALL) {
    emit('update:modelValue', props.allValue)
    emit('change', null)
  } else {
    emit('update:modelValue', draft.value)
    emit('change', allOptions.value.find((o) => o.id === draft.value) ?? null)
  }
}
function cancel() {
  show.value = false
  emit('cancel')
}
function clear() {
  emit('update:modelValue', null)
  emit('change', null)
}
</script>

<template>
  <div :class="['shw-list-picker', { 'shw-list-picker--inline': labelInline, 'shw-list-picker--card': true, 'shw-list-picker--disabled': disabled }]">
    <div v-if="label && !labelInline" class="shw-list-picker__label">{{ label }}</div>
    <div class="shw-list-picker__trigger" @click="open">
      <span v-if="label && labelInline" class="shw-list-picker__inline-label">{{ label }}</span>
      <span :class="['shw-list-picker__value', { 'shw-list-picker__value--placeholder': !display }]">{{ display || placeholder }}</span>
      <span v-if="showClear" class="shw-list-picker__icon shw-list-picker__clear" @click.stop="clear"><ShwIcon name="close" /></span>
      <span v-else class="shw-list-picker__icon"><ShwIcon :name="arrowIcon" class="shw-list-picker__arrow" /></span>
    </div>
    <ShwPopup v-model:show="show" position="bottom" round :z-index="zIndex" custom-style="--shw-surface: var(--shw-surface-elevated)" :safe-area-inset-bottom="safeAreaInsetBottom">
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">{{ title }}</div>
        <div v-if="searchable" class="shw-list-picker__search"><ShwInput v-model="keyword" left-icon="search" clear-icon="close" placeholder="搜索" clearable /></div>
        <div class="shw-list-picker__list">
          <div v-if="showAllOption" :class="['shw-list-picker__item', { 'shw-list-picker__item--active': draft === ALL }]" @click="pick(ALL)">
            <div class="shw-list-picker__text">{{ allLabel }}</div><ShwIcon v-if="draft === ALL" name="check" class="shw-list-picker__check" />
          </div>
          <template v-for="(group, groupIndex) in groupList" :key="groupIndex">
          <div v-if="group.title" class="shw-list-picker__group-title">{{ group.title }}</div>
          <div v-for="item in group.options" :key="item.id" :class="['shw-list-picker__item', { 'shw-list-picker__item--active': draft === item.id }]" @click="pick(item.id)">
            <ShwIcon v-if="item.icon" :name="item.icon" class="shw-list-picker__option-icon" />
            <div class="shw-list-picker__text">
              <div>{{ item[labelKey] }}</div>
              <div v-if="subLabelKey && item[subLabelKey]" class="shw-list-picker__sub">{{ item[subLabelKey] }}</div>
            </div>
            <ShwIcon v-if="draft === item.id" name="check" class="shw-list-picker__check" />
          </div>
          </template>
          <div v-if="!list.length && !showAllOption" class="shw-list-picker__empty">{{ emptyTip }}</div>
        </div>
        <div class="shw-list-picker__footer">
          <ShwButton v-if="showCancel" class="shw-list-picker__btn shw-list-picker__btn--cancel" :text="cancelText" @click="cancel" />
          <ShwButton class="shw-list-picker__btn" type="primary" :text="confirmText" :disabled="draft == null" @click="confirm" />
        </div>
      </div>
    </ShwPopup>
  </div>
</template>

<style>
.shw-list-picker { color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-list-picker__label { padding: 0 var(--shw-space-xxs) var(--shw-space-xs); color: var(--shw-text-secondary); font-size: var(--shw-picker-label-font-size, var(--shw-font-size-md)); line-height: var(--shw-picker-label-line-height, calc(var(--shw-space) * 5)); }
.shw-list-picker__trigger { display: flex; align-items: center; gap: 0; box-sizing: border-box; min-height: var(--shw-picker-height, calc(var(--shw-space) * 10)); cursor: pointer; }
.shw-range-calendar .shw-list-picker__trigger { gap: var(--shw-space-xs); }
.shw-list-picker--card .shw-list-picker__trigger {
  padding: 0 var(--shw-field-padding, var(--shw-space-lg)); border: var(--shw-picker-border, none); border-radius: var(--shw-field-radius, var(--shw-radius));
  background: var(--shw-field-bg); box-shadow: var(--shw-field-shadow, var(--shw-shadow-elevated));
}
.shw-list-picker__inline-label { flex: none; color: var(--shw-text-primary); }
.shw-list-picker__value { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.shw-list-picker--inline .shw-list-picker__value { text-align: right; }
.shw-list-picker__value--placeholder { color: var(--shw-text-hint); }
.shw-list-picker__icon { display: flex; align-items: center; color: var(--shw-text-hint); }
.shw-list-picker__arrow.shw-list-picker__arrow { line-height: inherit; vertical-align: top; }
/* 清空：灰底圆形白色 close，替代箭头 */
.shw-list-picker__clear { justify-content: center; width: calc(var(--shw-space) * 4.5); height: calc(var(--shw-space) * 4.5); border-radius: var(--shw-radius-round); background: var(--shw-text-disabled); color: var(--shw-text-on-primary); font-size: calc(var(--shw-space) * 2.5); }
.shw-list-picker__clear .shw-icon { line-height: var(--shw-space-lg); }
/* 禁用：禁用底色 + 禁用文字，无阴影；可经组件层变量调整 */
.shw-list-picker--disabled { opacity: var(--shw-picker-disabled-opacity, 1); }
.shw-list-picker--disabled .shw-list-picker__trigger { background: var(--shw-picker-disabled-bg, var(--shw-bg-disabled)); box-shadow: none; cursor: not-allowed; }
.shw-list-picker--disabled .shw-list-picker__value { color: var(--shw-picker-disabled-color, var(--shw-text-disabled)); }
.shw-list-picker--disabled .shw-list-picker__value--placeholder, .shw-list-picker--disabled .shw-list-picker__icon { color: var(--shw-picker-disabled-color, var(--shw-text-disabled)); }

/* 弹层：标题栏、搜索区、列表（选中浅底）与「取消 + 确定」工具栏 */
.shw-list-picker__panel { display: flex; flex-direction: column; max-height: 70vh; }
.shw-list-picker__head { padding: var(--shw-space-lg); border-bottom: 1px solid var(--shw-border); color: var(--shw-text-primary); text-align: center; font-size: calc(var(--shw-font-size-md) + 1px); font-weight: var(--shw-font-weight-medium); }
.shw-list-picker__search {
  flex: none;
  padding: calc(var(--shw-space) * 2.5) var(--shw-space-md);
  border-bottom: 1px solid var(--shw-border);
  /* 弹层搜索框：36px 高、bg-tertiary 底、圆角 8px、无阴影、12px 内边距 */
  --shw-input-height: calc(var(--shw-control-height-sm) + var(--shw-space-xs));
  --shw-field-padding: var(--shw-space-md);
  --shw-field-bg: var(--shw-bg-tertiary);
  --shw-field-radius: var(--shw-space-sm);
  --shw-field-shadow: none;
  --shw-input-card-padding-y: 0;
  --shw-input-line-height: 0;
}
.shw-list-picker__search .shw-input__clear { margin-right: var(--shw-space-xs); }
.shw-list-picker__list { flex: none; min-height: calc(var(--shw-space) * 25); max-height: 45vh; overflow-y: auto; scrollbar-width: none; }
.shw-list-picker__list::-webkit-scrollbar { display: none; }
.shw-list-picker__item {
  display: flex; align-items: center; justify-content: space-between; padding: var(--shw-space-md) var(--shw-space-lg); border-bottom: 1px solid var(--shw-border);
  color: var(--shw-text-primary); font-size: calc(var(--shw-font-size-md) + 1px); cursor: pointer;
}
.shw-list-picker__item:last-child { border-bottom: 0; }
.shw-list-picker__item:active { background: var(--shw-bg-secondary); }
.shw-list-picker__item--active, .shw-list-picker__item--active:active { background: var(--shw-primary-light); color: var(--shw-primary); font-weight: var(--shw-font-weight-medium); }
.shw-list-picker__text { flex: 1; min-width: 0; overflow: hidden; }
.shw-list-picker__text > div { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.shw-list-picker__sub { margin-top: calc(var(--shw-space) * 0.75); color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); font-weight: var(--shw-font-weight-regular); }
.shw-list-picker__check { flex: none; margin-left: var(--shw-space-sm); color: var(--shw-primary); font-size: var(--shw-font-size-lg); line-height: inherit; }
.shw-list-picker__empty { display: flex; align-items: center; justify-content: center; padding: calc(var(--shw-space) * 10) 0; color: var(--shw-text-hint); font-size: var(--shw-font-size-md); }
.shw-list-picker__footer {
  display: flex; gap: var(--shw-picker-footer-gap, calc(var(--shw-space) * 2.5)); padding: var(--shw-picker-footer-padding, calc(var(--shw-space) * 2.5) var(--shw-space-md));
  border-top: 1px solid var(--shw-border); background: var(--shw-surface);
  --shw-button-disabled-blend-text: var(--shw-text-on-primary);
}
.shw-list-picker__btn.shw-list-picker__btn.shw-list-picker__btn.shw-list-picker__btn {
  flex: 1; height: calc(var(--shw-space) * 10.5); padding: 0; border: 0; border-radius: var(--shw-radius-round);
  font-size: calc(var(--shw-font-size-md) + 1px); font-weight: var(--shw-font-weight-medium); line-height: normal;
}
.shw-list-picker__btn--cancel.shw-list-picker__btn--cancel.shw-list-picker__btn--cancel.shw-list-picker__btn--cancel { background: var(--shw-bg-secondary); color: var(--shw-text-secondary); }

.shw-list-picker__group-title { padding: var(--shw-space-sm) var(--shw-space-lg); background: var(--shw-bg-secondary); color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); }
.shw-list-picker__option-icon { margin-right: var(--shw-space-sm); color: var(--shw-text-secondary); font-size: var(--shw-font-size-lg); }
</style>
