<script setup lang="ts">
import { computed } from 'vue'
import { addUnit } from '../../utils/unit'
const props = withDefaults(defineProps<{ percentage?: number; showText?: boolean; text?: string; color?: string; trackColor?: string; strokeWidth?: number | string }>(), { percentage: 0, showText: true, text: '', color: '', trackColor: '', strokeWidth: 'var(--shw-space-sm)' })
const percent = computed(() => Number.isFinite(Number(props.percentage)) ? Math.round(Math.max(0, Math.min(100, Number(props.percentage))) * 100) / 100 : 0)
</script>
<template><div class="shw-progress" role="progressbar" aria-label="进度" :aria-valuenow="percent" :aria-valuemin="0" :aria-valuemax="100"><div class="shw-progress__track" :style="{ height: addUnit(strokeWidth), background: trackColor || undefined }"><div class="shw-progress__fill" :style="{ width: `${percent}%`, background: color || undefined }" /></div><span v-if="showText" class="shw-progress__text">{{ text || `${percent}%` }}</span></div></template>
<style>
.shw-progress { display: flex; align-items: center; gap: var(--shw-space-sm); }
.shw-progress__track { flex: 1; min-width: 0; overflow: hidden; border-radius: var(--shw-radius-round); background: var(--shw-bg-tertiary); }
.shw-progress__fill { height: 100%; border-radius: inherit; background: var(--shw-primary); transition: width 0.3s; }
.shw-progress__text { flex: none; color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
</style>
