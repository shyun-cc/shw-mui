<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { getImageDefaults, subscribeImageDefaults } from '@shwkj/shw-mui-core'
import ShwIcon from '../icon/Icon.vue'
import ShwLoading from '../loading/Loading.vue'
import { showImagePreview } from '../image-preview'
import { addUnit } from '../../utils/unit'
const props = withDefaults(defineProps<{ src?: string; alt?: string; mode?: 'aspectFill' | 'aspectFit' | 'scaleToFill'; width?: number | string; height?: number | string; radius?: number | string; lazy?: boolean; showLoading?: boolean; showError?: boolean; loadingSrc?: string; errorSrc?: string; preview?: boolean }>(), { src: '', alt: '', mode: 'aspectFill', width: '100%', height: 'calc(var(--shw-control-height-lg) * 3)', radius: 0, lazy: false, showLoading: true, showError: true, loadingSrc: '', errorSrc: '', preview: false })
const emit = defineEmits<{ load: [dimensions: { width: number; height: number }]; error: [error: { message: string }]; click: [] }>()
const defaults = ref(getImageDefaults()), phase = ref('loading'), fallbackFailed = ref(false), loadingFailed = ref(false)
onBeforeUnmount(subscribeImageDefaults(() => { defaults.value = getImageDefaults(); fallbackFailed.value = false; loadingFailed.value = false }))
watch(() => props.src, () => { phase.value = props.src ? 'loading' : 'error'; fallbackFailed.value = false; loadingFailed.value = false }, { immediate: true })
watch(() => [props.errorSrc, props.loadingSrc], () => { fallbackFailed.value = false; loadingFailed.value = false })
const fallback = computed(() => props.errorSrc || defaults.value.errorSrc), placeholder = computed(() => props.loadingSrc || defaults.value.loadingSrc)
const style = computed(() => ({ width: addUnit(props.width), height: addUnit(props.height), borderRadius: addUnit(props.radius) }))
const fit = computed(() => props.mode === 'aspectFit' ? 'contain' : props.mode === 'scaleToFill' ? 'fill' : 'cover')
function loaded(event: Event) { phase.value = 'loaded'; const image = event.target as HTMLImageElement; emit('load', { width: image.naturalWidth, height: image.naturalHeight }) }
function failed() { phase.value = 'error'; emit('error', { message: '图片加载失败' }) }
async function click() { emit('click'); if (props.preview && phase.value === 'loaded') { try { await showImagePreview({ urls: [props.src] }) } catch (error) { emit('error', { message: (error as Error).message }) } } }
</script>
<template>
 <div class="shw-image" :style="style" :tabindex="preview ? 0 : undefined" @click="click" @keydown.enter.prevent="click" @keydown.space.prevent="click">
  <img v-if="src && phase !== 'error'" :key="src" :src="src" :alt="alt" :loading="lazy ? 'lazy' : 'eager'" class="shw-image__media" :style="{ objectFit: fit, opacity: phase === 'loaded' ? 1 : 0 }" @load="loaded" @error="failed" />
  <div v-if="phase === 'loading' && showLoading" class="shw-image__placeholder"><img v-if="placeholder && !loadingFailed" :src="placeholder" alt="" class="shw-image__media" @error="loadingFailed = true" /><ShwLoading v-else /></div>
  <div v-if="phase === 'error' && showError" class="shw-image__placeholder"><img v-if="fallback && !fallbackFailed" :src="fallback" alt="" class="shw-image__media" @error="fallbackFailed = true" /><ShwIcon v-else name="fail" /></div>
 </div>
</template>
<style>
.shw-image { position: relative; display: inline-block; overflow: hidden; background: var(--shw-bg-secondary); vertical-align: middle; }
.shw-image__media { display: block; width: 100%; height: 100%; object-fit: contain; }
.shw-image__placeholder { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: center; color: var(--shw-text-hint); font-size: var(--shw-font-size-xxl); }
</style>
