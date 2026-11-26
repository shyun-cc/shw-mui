<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { regionColumns, regionPickerColumns, findRegionPath, resolveRegionPath, regionSelection, type RegionInput, type RegionPickerResult, type PickerResult } from '@shwkj/shw-mui-core'
import ShwIcon from '../icon/Icon.vue'
import ShwPicker from '../picker/Picker.vue'
import ShwPopup from '../popup/Popup.vue'
import ShwButton from '../button/Button.vue'
import ShwLoading from '../loading/Loading.vue'
import '../list-picker/ListPicker.vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  regions?: RegionInput[]
  title?: string
  label?: string
  labelInline?: boolean
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
  loading?: boolean
  emptyText?: string
  arrowIcon?: string
  zIndex?: number
}>(), {
  modelValue: '', regions: () => [], title: '选择地址', label: '', labelInline: false,
  placeholder: '请选择地址', clearable: false, disabled: false, loading: false,
  emptyText: '暂无地址数据', arrowIcon: 'arrow-right', zIndex: 100,
})
const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [result: RegionPickerResult]
  cancel: []
}>()
const show = ref(false)
const draftValues = ref<string[]>([])
const columns = computed(() => regionColumns(props.regions))
const draft = computed(() => regionSelection(resolveRegionPath(columns.value, draftValues.value)))
const visibleColumns = computed(() => regionPickerColumns(columns.value, draft.value.values))
const display = computed(() => regionSelection(findRegionPath(columns.value, props.modelValue)).labels.join(' / ') || props.modelValue)
const blocked = computed(() => props.disabled || props.loading)
function resetDraft() {
  draftValues.value = regionSelection(resolveRegionPath(columns.value,
    findRegionPath(columns.value, props.modelValue).map((node) => node.value))).values
}
function open() {
  if (props.disabled) return
  resetDraft()
  show.value = true
}
function onPickerChange(result: PickerResult & { columnIndex: number }) {
  if (!blocked.value) draftValues.value = regionSelection(resolveRegionPath(columns.value, result.selectedValues.slice(0, result.columnIndex + 1))).values
}
function cancel() {
  if (!show.value) return
  show.value = false
  draftValues.value = []
  emit('cancel')
}
function confirm() {
  if (!show.value || blocked.value || !draft.value.value) return
  const result = draft.value
  show.value = false
  draftValues.value = []
  emit('update:modelValue', result.value)
  emit('change', result)
}
function clear() {
  if (blocked.value) return
  emit('update:modelValue', '')
  emit('change', regionSelection([]))
}
watch([columns, () => props.modelValue], () => { if (show.value) resetDraft() })
watch(() => props.disabled, (disabled) => { if (disabled) cancel() })
</script>

<template>
  <div :class="['shw-region-picker', { 'shw-region-picker--inline': labelInline, 'shw-region-picker--disabled': disabled }]">
    <div v-if="label && !labelInline" class="shw-region-picker__label">{{ label }}</div>
    <div class="shw-region-picker__trigger">
      <button type="button" class="shw-region-picker__open" :disabled="disabled" :aria-label="`${label || title}: ${display || placeholder}`" @click="open">
        <span v-if="label && labelInline" class="shw-region-picker__inline-label">{{ label }}</span>
        <span :class="['shw-region-picker__value', { 'shw-region-picker__value--placeholder': !display }]">{{ display || placeholder }}</span>
        <span class="shw-region-picker__icon"><ShwIcon :name="arrowIcon" class="shw-region-picker__arrow" /></span>
      </button>
      <button v-if="clearable && display && !blocked" type="button" class="shw-region-picker__clear" aria-label="清空地址" @click="clear">
        <ShwIcon name="clear" />
      </button>
    </div>
    <ShwPopup :show="show" @update:show="!$event && cancel()" position="bottom" round safe-area-inset-bottom :z-index="zIndex" custom-style="--shw-surface: var(--shw-surface-elevated)">
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">{{ title }}</div>
        <div v-if="loading" class="shw-region-picker__state" role="status"><ShwLoading />加载中</div>
        <div v-else-if="!columns.length" class="shw-region-picker__state" role="status">{{ emptyText }}</div>
        <ShwPicker v-else-if="show" option-marquee :columns="visibleColumns" :model-value="draft.values" :readonly="disabled" :show-toolbar="false" :visible-option-num="6" :column-labels="['第一级地址', '第二级地址', '第三级地址']" @change="onPickerChange" />
        <div class="shw-list-picker__footer">
          <ShwButton class="shw-list-picker__btn shw-list-picker__btn--cancel" text="取消" @click="cancel" />
          <ShwButton class="shw-list-picker__btn" type="primary" text="确定" :disabled="blocked || !draft.value" @click="confirm" />
        </div>
      </div>
    </ShwPopup>
  </div>
</template>

<style>
.shw-region-picker { color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-region-picker__label { padding: 0 var(--shw-space-xxs) var(--shw-space-xs); color: var(--shw-text-secondary); font-size: var(--shw-picker-label-font-size, var(--shw-font-size-sm)); line-height: var(--shw-picker-label-line-height, inherit); }
.shw-region-picker__trigger {
  display: flex; align-items: center; box-sizing: border-box; min-height: var(--shw-picker-height, var(--shw-control-height-md));
  border: var(--shw-picker-border, none); border-radius: var(--shw-field-radius, var(--shw-radius)); background: var(--shw-field-bg); box-shadow: var(--shw-field-shadow, none);
}
.shw-region-picker__open { display: flex; align-items: center; gap: var(--shw-space-xs); flex: 1; min-width: 0; min-height: var(--shw-picker-height, var(--shw-control-height-md)); padding: 0 var(--shw-field-padding, var(--shw-space-lg)); border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.shw-region-picker__inline-label { flex: none; }
.shw-region-picker__value { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.shw-region-picker--inline .shw-region-picker__value { text-align: right; }
.shw-region-picker__value--placeholder, .shw-region-picker__icon { color: var(--shw-text-hint); }
.shw-region-picker__icon { display: flex; align-items: center; }
.shw-region-picker__arrow.shw-region-picker__arrow { line-height: inherit; vertical-align: top; }
.shw-region-picker__clear { display: flex; align-items: center; padding: 0 var(--shw-space-lg) 0 0; border: 0; background: transparent; color: var(--shw-text-hint); cursor: pointer; }
.shw-region-picker--disabled { opacity: var(--shw-picker-disabled-opacity, 0.5); }
.shw-region-picker--disabled .shw-region-picker__trigger { background: var(--shw-picker-disabled-bg, var(--shw-field-bg)); box-shadow: none; }
.shw-region-picker--disabled .shw-region-picker__value { color: var(--shw-picker-disabled-color, var(--shw-text-primary)); }
.shw-region-picker--disabled .shw-region-picker__value--placeholder, .shw-region-picker--disabled .shw-region-picker__icon { color: var(--shw-picker-disabled-color, var(--shw-text-hint)); }
.shw-region-picker--disabled .shw-region-picker__open { cursor: not-allowed; }
.shw-region-picker__state { display: flex; align-items: center; justify-content: center; gap: var(--shw-space-sm); min-height: calc(var(--shw-control-height-md) * 6); color: var(--shw-text-secondary); }
</style>
