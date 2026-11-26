<script setup lang="ts">
import { ref } from 'vue'
import ShwIcon from '../icon/Icon.vue'
export type NoticeBarType = 'info' | 'warning' | 'danger' | 'success'
withDefaults(defineProps<{ type?: NoticeBarType; icon?: string; text?: string; wrapable?: boolean; closeable?: boolean; scrollable?: boolean }>(), { type: 'info', icon: 'info', text: '', wrapable: false, closeable: false, scrollable: false })
const emit = defineEmits<{ close: [] }>()
const visible = ref(true)
function close() { if (visible.value) { visible.value = false; emit('close') } }
</script>
<template>
 <div v-if="visible" :class="['shw-notice-bar', `shw-notice-bar--${type}`]" role="status">
  <ShwIcon v-if="icon" :name="icon" class="shw-notice-bar__icon" />
  <div class="shw-notice-bar__viewport"><div :class="['shw-notice-bar__content', { 'shw-notice-bar__content--wrap': wrapable, 'shw-notice-bar__content--scroll': scrollable && !wrapable }]">{{ text }}<slot /></div></div>
  <button v-if="closeable" type="button" class="shw-notice-bar__close" aria-label="关闭提示" @click="close"><ShwIcon name="close" /></button>
 </div>
</template>
<style>
.shw-notice-bar { display: flex; align-items: center; gap: var(--shw-space-sm); padding: var(--shw-notice-padding, var(--shw-space-md)); border-radius: var(--shw-notice-radius, var(--shw-radius)); background: var(--shw-info-light); color: var(--shw-text-primary); font-size: var(--shw-font-size-sm); --shw-notice-tone: var(--shw-info); }
.shw-notice-bar--warning { background: var(--shw-warning-light); --shw-notice-tone: var(--shw-warning); }
.shw-notice-bar--danger { background: var(--shw-error-light); --shw-notice-tone: var(--shw-error); }
.shw-notice-bar--success { background: var(--shw-success-light); --shw-notice-tone: var(--shw-success); }
.shw-notice-bar__icon { flex: none; color: var(--shw-notice-tone); }
.shw-notice-bar__viewport { flex: 1; min-width: 0; overflow: hidden; }
.shw-notice-bar__content { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.shw-notice-bar__content--wrap { white-space: normal; overflow-wrap: anywhere; }
.shw-notice-bar__content--scroll { display: inline-block; overflow: visible; animation: shw-notice-scroll var(--shw-notice-duration, 20s) linear infinite; }
.shw-notice-bar__close { flex: none; display: flex; align-items: center; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
@keyframes shw-notice-scroll { from { transform: translateX(100%); } to { transform: translateX(-100%); } }
@media (prefers-reduced-motion: reduce) { .shw-notice-bar__content--scroll { animation: none; } }
</style>
