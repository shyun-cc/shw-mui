<script setup lang="ts">
import ShwButton, { type ButtonType } from '../button/Button.vue'
withDefaults(defineProps<{ text?: string; loading?: boolean; loadingText?: string; disabled?: boolean; type?: ButtonType; buttonIcon?: string; safeAreaInsetBottom?: boolean; useSlot?: boolean }>(), { text: '', loading: false, loadingText: '提交中…', disabled: false, type: 'primary', buttonIcon: '', safeAreaInsetBottom: true, useSlot: false })
defineEmits<{ click: [event: MouseEvent] }>()
</script>
<template>
<div :class="['shw-submit-bar', { 'shw-submit-bar--safe': safeAreaInsetBottom }]"><div class="shw-submit-bar__body">
<div v-if="$slots.tip" class="shw-submit-bar__tip"><slot name="tip" /></div>
<div class="shw-submit-bar__actions"><slot v-if="useSlot || $slots.default" /><ShwButton v-else :type="type" round block :text="text" :loading="loading" :loading-text="loadingText" :disabled="disabled" :icon="buttonIcon" @click="$emit('click', $event)" /></div>
</div></div>
</template>
<style>

.shw-submit-bar { background: var(--shw-submit-bar-bg, var(--shw-surface)); box-shadow: var(--shw-submit-bar-shadow, var(--shw-shadow)); }
.shw-submit-bar--safe { padding-bottom: env(safe-area-inset-bottom); }
.shw-submit-bar__body { padding: var(--shw-submit-bar-padding, var(--shw-space-sm) var(--shw-space-lg)); }
/* 提示区默认整行居中的统计/说明行（如“共 N 条”）；变量可改对齐、颜色、字号与底色 */
.shw-submit-bar__tip {
  box-sizing: border-box; width: 100%; padding-bottom: var(--shw-space-xs); text-align: var(--shw-submit-bar-tip-align, center);
  color: var(--shw-submit-bar-tip-color, var(--shw-text-secondary)); font-size: var(--shw-submit-bar-tip-font-size, var(--shw-font-size-sm));
  background: var(--shw-submit-bar-tip-bg, var(--shw-surface));
}
.shw-submit-bar__actions { display: flex; gap: var(--shw-space-sm); }
.shw-submit-bar__actions > * { flex: 1; min-width: 0; }

</style>
