<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, toRef, watch } from 'vue'
import { useLockScroll } from '../../composables/lock-scroll'
import ShwIcon from '../icon/Icon.vue'

const props = defineProps<{ show: boolean; urls: string[]; current: number }>()
const emit = defineEmits<{ close: []; change: [index: number] }>()
const failed = ref(false)
const page = computed(() => `${props.current + 1} / ${props.urls.length}`)
useLockScroll(toRef(() => props.show))
watch(() => [props.urls, props.current], () => { failed.value = false })

let touchStartX: number | null = null
function changeBy(offset: number) {
  const next = Math.max(0, Math.min(props.urls.length - 1, props.current + offset))
  if (next !== props.current) emit('change', next)
}
function onTouchStart(e: TouchEvent) { touchStartX = e.changedTouches[0]?.clientX ?? null }
function onTouchEnd(e: TouchEvent) {
  const startX = touchStartX
  touchStartX = null
  const endX = e.changedTouches[0]?.clientX
  if (startX === null || endX === undefined) return
  const delta = endX - startX
  if (Math.abs(delta) >= 40) changeBy(delta < 0 ? 1 : -1)
}
function onKey(e: KeyboardEvent) {
  if (!props.show) return
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'ArrowLeft') changeBy(-1)
  else if (e.key === 'ArrowRight') changeBy(1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div v-if="show" class="shw-image-preview" @click.self="emit('close')" @touchstart.passive="onTouchStart" @touchend="onTouchEnd">
    <button type="button" class="shw-image-preview__close" aria-label="关闭图片预览" @click="emit('close')"><ShwIcon name="close" /></button>
    <button v-if="current > 0" type="button" class="shw-image-preview__nav shw-image-preview__nav--prev" aria-label="上一张" @click="changeBy(-1)"><ShwIcon name="arrow-left" /></button>
    <div class="shw-image-preview__stage" @click.self="emit('close')">
      <img v-if="!failed" :key="urls[current]" :src="urls[current]" :alt="`预览图片 ${current + 1}`" @error="failed = true" />
      <div v-else class="shw-image-preview__error">图片加载失败</div>
    </div>
    <button v-if="current < urls.length - 1" type="button" class="shw-image-preview__nav shw-image-preview__nav--next" aria-label="下一张" @click="changeBy(1)"><ShwIcon name="arrow-right" /></button>
    <div class="shw-image-preview__page">{{ page }}</div>
  </div>
</template>

<style>
.shw-image-preview { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 4000; background: var(--shw-image-preview-bg, var(--shw-overlay-bg)); color: var(--shw-text-on-primary); }
.shw-image-preview__stage { position: absolute; top: calc(var(--shw-control-height-lg) + env(safe-area-inset-top)); right: 0; bottom: calc(var(--shw-control-height-lg) + env(safe-area-inset-bottom)); left: 0; display: flex; align-items: center; justify-content: center; touch-action: pan-y; }
.shw-image-preview__stage img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; }
.shw-image-preview__error { padding: var(--shw-space-lg); text-align: center; }
.shw-image-preview__close, .shw-image-preview__nav { position: absolute; z-index: 1; display: flex; align-items: center; justify-content: center; width: var(--shw-control-height-lg); height: var(--shw-control-height-lg); padding: 0; border: 0; background: transparent; color: inherit; font-size: var(--shw-font-size-xl); cursor: pointer; }
.shw-image-preview__close { top: env(safe-area-inset-top); right: 0; }
.shw-image-preview__nav { top: 50%; transform: translateY(-50%); }
.shw-image-preview__nav--prev { left: 0; }
.shw-image-preview__nav--next { right: 0; }
.shw-image-preview__page { position: absolute; right: 0; bottom: calc(var(--shw-space-lg) + env(safe-area-inset-bottom)); left: 0; text-align: center; font-size: var(--shw-font-size-sm); }
</style>
