<script setup lang="ts">
import { computed } from 'vue'
import ShwLoading from '../loading/Loading.vue'
export type ListFooterStatus = 'loading' | 'more' | 'finished' | 'error'
const props = withDefaults(defineProps<{ status?: ListFooterStatus; loadingText?: string; finishedText?: string; errorText?: string; moreText?: string; clickable?: boolean; divider?: boolean }>(), { status: 'more', loadingText: '加载中…', finishedText: '没有更多了', errorText: '加载失败，点击重试', moreText: '点击加载更多', clickable: true, divider: false })
const emit = defineEmits<{ load: [] }>()
const canLoad = computed(() => props.clickable && (props.status === 'more' || props.status === 'error'))
const text = computed(() => ({ loading: props.loadingText, finished: props.finishedText, error: props.errorText, more: props.moreText })[props.status])
</script>
<template>
 <div :class="['shw-list-footer', { 'shw-list-footer--divider': divider && status === 'finished' }]" aria-live="polite">
  <ShwLoading v-if="status === 'loading'" size="1em" />
  <button v-if="canLoad" type="button" class="shw-list-footer__button" @click="emit('load')"><slot>{{ text }}</slot></button>
  <span v-else><slot>{{ text }}</slot></span>
 </div>
</template>
<style>
.shw-list-footer { display: flex; align-items: center; justify-content: center; gap: var(--shw-space-sm); padding: var(--shw-space-lg); color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); }
.shw-list-footer__button { padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.shw-list-footer--divider::before, .shw-list-footer--divider::after { content: ''; flex: 1; height: 1px; background: var(--shw-divider); }
</style>
