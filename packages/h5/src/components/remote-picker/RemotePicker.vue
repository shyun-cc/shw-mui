<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RemoteSearch, type RemoteState } from '@shwkj/shw-mui-core'
import ShwPopup from '../popup/Popup.vue'
import ShwInput from '../input/Input.vue'
import ShwIcon from '../icon/Icon.vue'
import ShwButton from '../button/Button.vue'
import ShwLoading from '../loading/Loading.vue'
import type { PickerItem } from '../list-picker/ListPicker.vue'

type Id = number | string
export type RemoteFetchFn = (url: string, params: Record<string, unknown>) => Promise<PickerItem[]>

const props = withDefaults(
  defineProps<{
    modelValue?: Id | null; url?: string; fetchFn?: RemoteFetchFn; params?: Record<string, unknown>
    keywordParam?: string; selectedIdParam?: string; perPage?: number; perPageParam?: string; debounceMs?: number; autoload?: boolean
    title?: string; label?: string; labelInline?: boolean; placeholder?: string
    labelKey?: string; subLabelKey?: string; clearable?: boolean; disabled?: boolean
    arrowIcon?: string; zIndex?: number
    emptyText?: string; noMatchText?: string
    showCancel?: boolean; cancelText?: string; confirmText?: string; safeAreaInsetBottom?: boolean
  }>(),
  {
    modelValue: null, url: '', fetchFn: undefined, params: () => ({}), keywordParam: 'keyword', selectedIdParam: 'selectedId',
    perPage: 50, perPageParam: 'perPage', debounceMs: 300, autoload: true, title: '请选择', label: '', labelInline: false,
    placeholder: '请选择', labelKey: 'name', subLabelKey: '', clearable: false, disabled: false,
    arrowIcon: 'arrow-right', zIndex: 100, emptyText: '', noMatchText: '',
    showCancel: true, cancelText: '取消', confirmText: '确定', safeAreaInsetBottom: false,
  },
)
const emit = defineEmits<{ 'update:modelValue': [v: Id | null]; change: [item: PickerItem | null]; cancel: [] }>()

const state = ref<RemoteState<PickerItem>>({ options: [], loading: false, error: false, keyword: '', loadedKeyword: null })
const search = new RemoteSearch<PickerItem>({
  debounceMs: props.debounceMs,
  onChange: (s) => { state.value = s; remember() },
  request: (keyword) => {
    if (!props.fetchFn) return Promise.resolve([])
    const p: Record<string, unknown> = { ...props.params, [props.keywordParam]: keyword, [props.selectedIdParam]: props.modelValue ?? '' }
    if (props.perPageParam) p[props.perPageParam] = props.perPage
    return props.fetchFn(props.url ?? '', p)
  },
})
onBeforeUnmount(() => search.dispose())

const show = ref(false)
const draft = ref<Id | null>(null)
/** 回显缓存：最近一次确认或请求结果中匹配 value 的项 */
const cached = ref<PickerItem | null>(null)
function remember() {
  const hit = state.value.options.find((o) => o.id === props.modelValue)
  if (hit) cached.value = hit
}
const selected = computed(() => (props.modelValue == null ? null : cached.value?.id === props.modelValue ? cached.value : null))
const display = computed(() => (selected.value ? String(selected.value[props.labelKey] ?? '') : ''))
const keyword = computed({ get: () => state.value.keyword, set: (v: string) => search.setKeyword(v) })

function resolveSelected() {
  remember()
  if (props.modelValue != null && props.fetchFn && !selected.value) void search.load()
}
watch(() => [props.modelValue, props.fetchFn], resolveSelected)
// 按内容比较：模板内联对象每次渲染都是新引用
watch(() => JSON.stringify(props.params), () => void search.load())
onMounted(resolveSelected)

function open() {
  if (props.disabled) return
  draft.value = props.modelValue
  show.value = true
  if (props.autoload && search.needsInitialLoad()) void search.load()
}
function onShow(v: boolean) {
  show.value = v
  if (!v) search.resetKeyword()
}
function confirm() {
  if (draft.value == null) return
  const item = state.value.options.find((o) => o.id === draft.value) ?? null
  if (item) cached.value = item
  onShow(false)
  emit('update:modelValue', draft.value)
  emit('change', item)
}
function cancel() {
  onShow(false)
  emit('cancel')
}
function clear() {
  if (props.disabled) return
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
      <span v-if="clearable && display && !disabled" class="shw-list-picker__icon shw-list-picker__clear" @click.stop="clear"><ShwIcon name="close" /></span>
      <span v-else class="shw-list-picker__icon"><ShwIcon :name="arrowIcon" class="shw-list-picker__arrow" /></span>
    </div>
    <ShwPopup :show="show" position="bottom" round :z-index="zIndex" custom-style="--shw-surface: var(--shw-surface-elevated)" :safe-area-inset-bottom="safeAreaInsetBottom" @update:show="onShow">
      <div class="shw-list-picker__panel">
        <div class="shw-list-picker__head">{{ title }}</div>
        <div class="shw-list-picker__search"><ShwInput v-model="keyword" left-icon="search" clear-icon="close" placeholder="搜索" clearable /></div>
        <div class="shw-list-picker__list">
          <div v-if="state.loading" class="shw-list-picker__empty"><ShwLoading :size="16">加载中…</ShwLoading></div>
          <div v-else-if="state.error" class="shw-list-picker__empty shw-remote-picker__retry" @click="search.load()">加载失败，点击重试</div>
          <template v-else>
            <div v-for="item in state.options" :key="item.id" :class="['shw-list-picker__item', { 'shw-list-picker__item--active': draft === item.id }]" @click="draft = item.id">
              <div class="shw-list-picker__text">
                <div>{{ item[labelKey] }}</div>
                <div v-if="subLabelKey && item[subLabelKey]" class="shw-list-picker__sub">{{ item[subLabelKey] }}</div>
              </div>
              <ShwIcon v-if="draft === item.id" name="check" class="shw-list-picker__check" />
            </div>
            <div v-if="!state.options.length" class="shw-list-picker__empty">{{ state.keyword ? noMatchText || '暂无匹配项' : emptyText || '暂无数据' }}</div>
          </template>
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
.shw-remote-picker__retry { color: var(--shw-text-secondary); cursor: pointer; }
</style>
