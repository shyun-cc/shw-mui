<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { addUnit } from '../../utils/unit'
export type SwiperItemData = string | { src?: string; alt?: string; [key: string]: unknown }
const props = withDefaults(defineProps<{ items?: SwiperItemData[]; autoplay?: boolean; interval?: number; duration?: number; circular?: boolean; indicator?: 'dots' | 'counter' | 'none'; initialIndex?: number; height?: number | string; radius?: number | string }>(), { items: () => [], autoplay: false, interval: 3000, duration: 300, circular: false, indicator: 'dots', initialIndex: 0, height: 'calc(var(--shw-control-height-lg) * 4)', radius: 'var(--shw-radius)' })
const emit = defineEmits<{ change: [current: number]; clickItem: [index: number, item: SwiperItemData] }>()
defineSlots<{ item(props: { item: SwiperItemData; index: number }): unknown }>()
const root = ref<HTMLElement>(), current = ref(0), position = ref(0), drag = ref(0), dragging = ref(false), instant = ref(true)
const images = computed(() => props.items.map((item, index) => ({ ...(typeof item === 'string' ? { src: item, alt: '' } : item), index })))
const loop = computed(() => props.circular && images.value.length > 1)
const slides = computed(() => loop.value ? [images.value[images.value.length - 1], ...images.value, images.value[0]] : images.value)
const duration = computed(() => Number.isFinite(props.duration) ? Math.max(0, props.duration) : 300)
const style = computed(() => ({ height: addUnit(props.height), borderRadius: addUnit(props.radius) }))
const trackStyle = computed(() => ({ transform: `translateX(calc(${-position.value * 100}% + ${drag.value}px))`, transitionDuration: `${dragging.value || instant.value ? 0 : duration.value}ms` }))
let timer: ReturnType<typeof setInterval> | undefined, finishTimer: ReturnType<typeof setTimeout> | undefined, frame = 0, mounted = false, animating = false
let x = 0, y = 0, active = false, direction = '', dragged = false
function stop() { clearInterval(timer) }
function start() { stop(); if (mounted && props.autoplay && images.value.length > 1 && !document.hidden) timer = setInterval(() => go(current.value + 1), Number.isFinite(props.interval) ? Math.max(500, props.interval) : 3000) }
function finish() {
 clearTimeout(finishTimer); animating = false; instant.value = true; position.value = current.value + (loop.value ? 1 : 0)
 nextTick(() => { if (mounted) { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { instant.value = false }) } })
}
function reset() { current.value = Math.max(0, Math.min(images.value.length - 1, Math.floor(props.initialIndex) || 0)); drag.value = 0; finish(); start() }
function go(index: number) {
 const count = images.value.length
 if (!count || animating) return
 const next = loop.value ? (index + count) % count : Math.max(0, Math.min(count - 1, index))
 if (next === current.value) return
 instant.value = false; position.value = loop.value ? index < 0 ? 0 : index >= count ? count + 1 : index + 1 : next
 current.value = next; animating = true; emit('change', next)
 finishTimer = setTimeout(finish, duration.value + 40)
}
function touchStart(event: TouchEvent) {
 if (event.touches.length !== 1) { touchEnd(true); return }
 if (animating || images.value.length < 2) return
 stop(); x = event.touches[0].clientX; y = event.touches[0].clientY; active = true; direction = ''; dragged = false
}
function touchMove(event: TouchEvent) {
 if (!active) return
 if (event.touches.length !== 1) { touchEnd(true); return }
 const dx = event.touches[0].clientX - x, dy = event.touches[0].clientY - y
 if (!direction && Math.max(Math.abs(dx), Math.abs(dy)) > 8) direction = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
 if (direction === 'x') { if (event.cancelable) event.preventDefault(); dragging.value = true; drag.value = dx }
}
function touchEnd(cancel = false) {
 if (!active) return
 const distance = drag.value; active = false; dragged = direction === 'x' && Math.abs(distance) > 8; drag.value = 0; dragging.value = false
 if (!cancel && dragged && Math.abs(distance) >= Math.max(24, (root.value?.clientWidth ?? 0) * 0.15)) go(current.value + (distance < 0 ? 1 : -1))
 start()
}
function click(index: number) { if (dragged) { dragged = false; return }; if (props.items[index] !== undefined) emit('clickItem', index, props.items[index]) }
watch(() => [props.initialIndex, props.items.length], reset, { immediate: true })
watch(() => props.circular, finish)
watch(() => [props.autoplay, props.interval], start)
onMounted(() => { mounted = true; reset(); document.addEventListener('visibilitychange', start) })
onBeforeUnmount(() => { mounted = false; stop(); clearTimeout(finishTimer); cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', start) })
</script>
<template>
 <div ref="root" class="shw-swiper" :style="style" @touchstart="touchStart" @touchmove="touchMove" @touchend="touchEnd()" @touchcancel="touchEnd(true)">
  <div class="shw-swiper__track" :style="trackStyle" @transitionend.self="finish"><div v-for="(item, i) in slides" :key="i" class="shw-swiper__slide" @click="click(item.index)"><slot name="item" :item="props.items[item.index]" :index="item.index"><img v-if="item.src" :src="item.src" :alt="item.alt || ''" class="shw-swiper__image" draggable="false" /></slot></div></div>
  <div v-if="indicator === 'dots' && images.length" class="shw-swiper__dots"><button v-for="(_, i) in images" :key="i" type="button" :class="['shw-swiper__dot', { 'shw-swiper__dot--active': current === i }]" :aria-label="`第 ${i + 1} 张`" @click="go(i)" /></div>
  <div v-if="indicator === 'counter' && images.length" class="shw-swiper__counter">{{ current + 1 }}/{{ images.length }}</div>
 </div>
</template>
<style>
.shw-swiper { position: relative; overflow: hidden; background: var(--shw-bg-secondary); touch-action: pan-y; }
.shw-swiper__track { display: flex; height: 100%; transition-property: transform; transition-timing-function: ease; }
.shw-swiper__slide { flex: 0 0 100%; min-width: 0; height: 100%; }
.shw-swiper__image { display: block; width: 100%; height: 100%; object-fit: cover; }
.shw-swiper__dots { position: absolute; bottom: var(--shw-space-sm); left: 0; right: 0; display: flex; justify-content: center; gap: var(--shw-space-xs); }
.shw-swiper__dot { width: var(--shw-space-sm); height: var(--shw-space-sm); padding: 0; border: 0; border-radius: var(--shw-radius-round); background: var(--shw-text-on-primary); opacity: 0.5; }
.shw-swiper__dot--active { background: var(--shw-primary); opacity: 1; }
.shw-swiper__counter { position: absolute; right: var(--shw-space-sm); bottom: var(--shw-space-sm); padding: var(--shw-space-xxs) var(--shw-space-sm); border-radius: var(--shw-radius-round); background: var(--shw-overlay-bg); color: var(--shw-text-on-primary); font-size: var(--shw-font-size-xs); }
</style>
