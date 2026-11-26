<script setup lang="ts">

import { computed, ref, onBeforeUnmount } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import ShwLoading from '../loading/Loading.vue'
import { showImagePreview } from '../image-preview'
import { showToast } from '../feedback'
import { addUnit } from '../../utils/unit'
export interface UploaderFile { url: string; status?: 'uploading' | 'done' | 'failed'; message?: string; isImage?: boolean; isVideo?: boolean; badge?: string }
export interface UploaderSelectedFile { file?: File; tempFilePath?: string; size: number; type: 'image' | 'video' }
const props = withDefaults(defineProps<{ fileList?: UploaderFile[]; maxCount?: number; accept?: 'image' | 'video' | 'media'; maxSize?: number; multiple?: boolean; disabled?: boolean; deletable?: boolean; previewSize?: number | string | [number | string, number | string]; badgeIndex?: number }>(), { fileList: () => [], maxCount: 9, accept: 'image', maxSize: 0, multiple: false, disabled: false, deletable: true, previewSize: '', badgeIndex: 0 })
const emit = defineEmits<{ 'update:fileList': [files: UploaderFile[]]; select: [files: UploaderSelectedFile[]]; oversize: [result: { files: UploaderSelectedFile[]; reason: 'size' | 'count' }]; delete: [result: { file: UploaderFile; index: number }]; 'click-preview': [result: { file: UploaderFile; index: number }]; 'select-error': [error: unknown]; 'preview-error': [error: unknown] }>()
const input = ref<HTMLInputElement>(), remaining = computed(() => Math.max(0, Math.floor(props.maxCount) - props.fileList.length))
const previewStyle = computed(() => Array.isArray(props.previewSize) ? { '--shw-uploader-preview-width': addUnit(props.previewSize[0]), '--shw-uploader-preview-height': addUnit(props.previewSize[1]) } : props.previewSize === '' ? undefined : { '--shw-uploader-preview-size': addUnit(props.previewSize) })
const acceptTypes = computed(() => props.accept === 'media' ? 'image/*,video/*' : props.accept + '/*')
const isImage = (file: UploaderFile) => file.isImage !== false && !file.isVideo
let alive = true
onBeforeUnmount(() => { alive = false })
function choose() { if (!props.disabled && remaining.value) input.value?.click() }
function select(event: Event) {
 const el = event.target as HTMLInputElement
 const files: UploaderSelectedFile[] = Array.from(el.files ?? []).map(file => ({ file, size: file.size, type: file.type.startsWith('video/') ? 'video' : 'image' }))
 el.value = ''
 if (!alive || props.disabled) return
 const oversized = files.filter(file => props.maxSize > 0 && file.size > props.maxSize)
 if (oversized.length) emit('oversize', { files: oversized, reason: 'size' })
 const valid = files.filter(file => !oversized.includes(file))
 if (valid.length > remaining.value) emit('oversize', { files: valid.slice(remaining.value), reason: 'count' })
 const accepted = valid.slice(0, remaining.value)
 if (accepted.length) emit('select', accepted)
}
function remove(index: number) { if (props.disabled) return; const file = props.fileList[index]; if (!file) return; emit('update:fileList', props.fileList.filter((_, i) => i !== index)); emit('delete', { file, index }) }
async function preview(file: UploaderFile, index: number) {
 if (props.disabled) return
 emit('click-preview', { file, index })
 if (!isImage(file) || !file.url) return
 try { await showImagePreview({ urls: props.fileList.filter(isImage).map(x => x.url).filter(Boolean), current: file.url }) }
 catch (error) { showToast({ title: '预览失败' }); emit('preview-error', error) }
}

</script>

<template>
<div :class="['shw-uploader', { 'shw-uploader--disabled': disabled }]" :style="previewStyle"><div v-for="(file, index) in fileList" :key="index" :class="['shw-uploader__item', { 'shw-uploader__item--has-delete': deletable && !disabled }]"><img v-if="isImage(file)" class="shw-uploader__preview" :src="file.url" alt="图片" @click="preview(file, index)" /><video v-else-if="file.isVideo" class="shw-uploader__preview" :src="file.url" muted playsinline preload="metadata" @click="preview(file, index)" /><span v-else class="shw-uploader__preview" @click="preview(file, index)"><ShwIcon name="info" /></span><div v-if="file.status === 'uploading' || file.status === 'failed'" class="shw-uploader__mask"><ShwLoading v-if="file.status === 'uploading'" /><ShwIcon v-else name="fail" /><span>{{ file.message || (file.status === 'uploading' ? '上传中' : '上传失败') }}</span></div><div v-if="file.badge || ($slots.badge && index === badgeIndex)" class="shw-uploader__badge"><slot v-if="index === badgeIndex && $slots.badge" name="badge" :file="file" :index="index" /><span v-else>{{ file.badge }}</span></div><button v-if="deletable && !disabled" type="button" class="shw-uploader__delete" :aria-label="'移除第' + (index + 1) + '个文件'" @click.stop="remove(index)"><ShwIcon name="trash" /></button></div><div v-if="remaining > 0" class="shw-uploader__upload" role="button" aria-label="选择文件" :tabindex="disabled ? -1 : 0" @click="choose" @keydown.enter.self="choose"><slot name="upload"><ShwIcon name="upload" class="shw-uploader__plus" /><span>选择文件</span></slot></div><input ref="input" class="shw-uploader__input" type="file" :accept="acceptTypes" :multiple="multiple" :disabled="disabled" @change="select" /></div>
</template>

<style>

.shw-uploader { --shw-upload-size: var(--shw-uploader-preview-size, calc(var(--shw-space) * 20)); display: flex; flex-wrap: wrap; gap: var(--shw-uploader-gap, var(--shw-space-sm)); }
.shw-uploader__item, .shw-uploader__upload { position: relative; box-sizing: border-box; width: var(--shw-uploader-preview-width, var(--shw-upload-size)); height: var(--shw-uploader-preview-height, var(--shw-upload-size)); border-radius: var(--shw-radius); background: var(--shw-bg-secondary); overflow: hidden; }
.shw-uploader__preview { display: block; width: 100%; height: 100%; object-fit: cover; }
.shw-uploader__upload { display: flex; align-items: center; justify-content: center; flex-direction: column; gap: var(--shw-space-xs); border: 1px dashed var(--shw-uploader-upload-border-color, var(--shw-text-disabled)); color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); cursor: pointer; }
.shw-uploader__delete { position: absolute; bottom: 0; left: 0; right: 0; z-index: 2; display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: 100%; height: var(--shw-uploader-delete-height, var(--shw-uploader-delete-size, var(--shw-control-height-xs))); padding: 0; border: 0; margin: 0; border-radius: 0; background: var(--shw-overlay-bg); color: var(--shw-text-on-primary); font-size: var(--shw-font-size-md); cursor: pointer; }
.shw-uploader__mask { position: absolute; top: 0; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: var(--shw-space-xs); padding: var(--shw-space-xs); color: var(--shw-text-on-primary); background: var(--shw-overlay-bg); font-size: var(--shw-font-size-xs); text-align: center; overflow-wrap: anywhere; pointer-events: none; }
.shw-uploader__badge { position: absolute; left: 0; bottom: 0; padding: var(--shw-space-xxs) var(--shw-space-xs); font-size: var(--shw-font-size-xs); color: var(--shw-text-on-primary); background: var(--shw-overlay-bg); }
.shw-uploader__item--has-delete .shw-uploader__badge { bottom: var(--shw-uploader-delete-height, var(--shw-uploader-delete-size, var(--shw-control-height-xs))); }
.shw-uploader--disabled { opacity: 0.5; }
.shw-uploader__input { display: none; }

.shw-uploader__plus { font-size: var(--shw-uploader-upload-icon-size, var(--shw-uploader-plus-size, var(--shw-font-size-xl))); }
</style>
