<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import ShwLoading from '../loading/Loading.vue'
import ShwEmpty from '../empty/Empty.vue'

const props = withDefaults(
  defineProps<{
    refreshing?: boolean; loading?: boolean; finished?: boolean; error?: boolean; empty?: boolean
    refreshDisabled?: boolean; offset?: number; immediateCheck?: boolean
    pullingText?: string; loosingText?: string; refreshingText?: string
    loadingText?: string; finishedText?: string; errorText?: string; emptyText?: string
  }>(),
  {
    refreshing: false, loading: false, finished: false, error: false, empty: false,
    refreshDisabled: false, offset: 50, immediateCheck: true,
    pullingText: '下拉刷新', loosingText: '释放刷新', refreshingText: '刷新中…',
    loadingText: '加载中…', finishedText: '没有更多了', errorText: '加载失败，点击重试', emptyText: '暂无数据',
  },
)
const emit = defineEmits<{
  'update:refreshing': [v: boolean]; 'update:loading': [v: boolean]; 'update:error': [v: boolean]
  refresh: []; load: []
}>()

const root = ref<HTMLElement>()
const head = ref<HTMLElement>()
const distance = ref(0)
const dragging = ref(false)
let startY = 0
let tracking = false

/** 刷新阈值取刷新头高度（= control-height-lg）。 */
const threshold = () => head.value?.offsetHeight || 50
const status = computed(() => {
  if (props.refreshing) return 'refreshing'
  if (distance.value <= 0) return 'normal'
  return distance.value >= threshold() ? 'loosing' : 'pulling'
})
const headText = computed(() => ({ refreshing: props.refreshingText, loosing: props.loosingText, pulling: props.pullingText, normal: '' })[status.value])
/** finished 且 finishedText 为空时不渲染底部（#305）。 */
const showFoot = computed(() => props.loading || props.error || !props.finished || !!props.finishedText)
const offsetY = computed(() => (props.refreshing && !dragging.value ? threshold() : distance.value))

function start(y: number) {
  if (props.refreshDisabled || props.refreshing || (root.value?.scrollTop ?? 0) > 0) return
  startY = y
  tracking = true
}
function move(y: number, e: Event) {
  if (!tracking) return
  const dy = y - startY
  if (dy <= 0) { distance.value = 0; dragging.value = false; return }
  if (e.cancelable) e.preventDefault()
  dragging.value = true
  distance.value = dy * 0.5
}
function end() {
  if (!tracking) return
  tracking = false
  dragging.value = false
  if (distance.value >= threshold()) {
    emit('update:refreshing', true)
    emit('refresh')
  }
  distance.value = 0
}
function onMouseDown(e: MouseEvent) {
  start(e.clientY)
  const mm = (ev: MouseEvent) => move(ev.clientY, ev)
  const mu = () => { end(); window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu) }
  window.addEventListener('mousemove', mm)
  window.addEventListener('mouseup', mu)
}

function check() {
  const el = root.value
  if (!el || props.loading || props.finished || props.error || props.refreshing || props.empty) return
  if (el.scrollHeight - el.scrollTop - el.clientHeight <= props.offset) {
    emit('update:loading', true)
    emit('load')
  }
}
function retry() {
  emit('update:error', false)
  emit('update:loading', true)
  emit('load')
}
watch(() => [props.loading, props.finished, props.refreshing, props.error], () => nextTick(check))
onMounted(() => { if (props.immediateCheck) nextTick(check) })
</script>

<template>
  <div
    ref="root" class="shw-list" @scroll="check"
    @touchstart="start($event.touches[0].clientY)" @touchmove="move($event.touches[0].clientY, $event)" @touchend="end" @touchcancel="end"
    @mousedown="onMouseDown"
  >
    <div :class="['shw-list__track', { 'shw-list__track--dragging': dragging }]" :style="{ transform: `translate3d(0, ${offsetY}px, 0)` }">
      <div ref="head" class="shw-list__head">
        <ShwLoading v-if="status === 'refreshing'" :size="16">{{ headText }}</ShwLoading>
        <span v-else>{{ headText }}</span>
      </div>
      <div v-if="$slots.header" class="shw-list__header"><slot name="header" /></div>
      <div v-if="empty" class="shw-list__empty"><slot name="empty"><ShwEmpty :description="emptyText" /></slot></div>
      <div v-else class="shw-list__body">
        <slot />
        <div v-if="showFoot" class="shw-list__foot">
          <ShwLoading v-if="loading" :size="16">{{ loadingText }}</ShwLoading>
          <span v-else-if="error" class="shw-list__retry" @click="retry">{{ errorText }}</span>
          <span v-else-if="finished">{{ finishedText }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.shw-list { position: relative; flex: 1; height: 100%; min-height: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; user-select: none; }
.shw-list__track { position: relative; display: flex; flex-direction: column; box-sizing: border-box; min-height: 100%; transition: transform 0.3s; }
/* 轨道至少撑满滚动区可视高度（#305）：header 与列表内容按自然高度排列，空态占满剩余高度并居中。 */
.shw-list__header, .shw-list__body { flex: none; }
.shw-list__empty { display: flex; flex: 1 0 auto; flex-direction: column; }
.shw-list__track--dragging { transition: none; }
.shw-list__head {
  position: absolute; left: 0; right: 0; top: 0; transform: translateY(-100%);
  display: flex; align-items: center; justify-content: center; height: var(--shw-control-height-lg);
  color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm);
}
.shw-list__foot { display: flex; align-items: center; justify-content: center; min-height: var(--shw-control-height-lg); color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
.shw-list__retry { cursor: pointer; }
</style>
