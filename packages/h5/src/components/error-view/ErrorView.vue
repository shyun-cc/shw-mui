<script setup lang="ts">
import { ref, watch } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import ShwButton from '../button/Button.vue'
const props = withDefaults(defineProps<{ icon?: string; image?: string; title?: string; subDescription?: string; size?: 'normal' | 'small'; description?: string; showRetry?: boolean; message?: string; retryText?: string }>(), { icon: 'fail', image: '', title: '', subDescription: '', size: 'normal', description: '', showRetry: true, message: '加载失败', retryText: '重新加载' })
defineEmits<{ retry: [] }>()
const imageFailed = ref(false)
watch(() => props.image, () => { imageFailed.value = false })
</script>

<template>
  <div :class="['shw-status-view', { 'shw-status-view--small': size === 'small' }]">
    <img v-if="image && !imageFailed" :src="image" class="shw-status-view__image" alt="" @error="imageFailed = true" />
    <ShwIcon v-else-if="icon" :name="icon" class="shw-status-view__icon shw-status-view__icon--error" />
    <div v-if="title" class="shw-status-view__title">{{ title }}</div>
    <div class="shw-status-view__text">{{ description || message }}</div>
    <div v-if="subDescription" class="shw-status-view__sub">{{ subDescription }}</div>
    <div class="shw-status-view__extra"><slot><ShwButton v-if="showRetry" size="small" round :text="retryText" @click="$emit('retry')" /></slot></div>
  </div>
</template>

<style>

.shw-status-view.shw-status-view--small { flex: none; min-height: 0; padding: var(--shw-space-md); }
.shw-status-view--small .shw-status-view__icon { font-size: var(--shw-font-size-xxl); }
.shw-status-view__image { width: calc(var(--shw-control-height-lg) * 2); height: calc(var(--shw-control-height-lg) * 2); object-fit: contain; }
.shw-status-view--small .shw-status-view__image { width: var(--shw-control-height-lg); height: var(--shw-control-height-lg); }
.shw-status-view__title { margin-top: var(--shw-space-md); color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-medium); }
.shw-status-view__sub { margin-top: var(--shw-space-xs); color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); }
</style>
