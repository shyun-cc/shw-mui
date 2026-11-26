<script setup lang="ts">

import ShwPopup from '../popup/Popup.vue'
import ShwButton from '../button/Button.vue'
const props = withDefaults(defineProps<{ autoClose?: boolean; showReset?: boolean; confirmLoading?: boolean; confirmDisabled?: boolean; show?: boolean; title?: string; resetText?: string; confirmText?: string; zIndex?: number; safeAreaInsetBottom?: boolean }>(), { autoClose: true, showReset: true, confirmLoading: false, confirmDisabled: false, show: false, title: '筛选条件', resetText: '重置', confirmText: '确认筛选', zIndex: 90, safeAreaInsetBottom: true })
const emit = defineEmits<{ 'update:show': [value: boolean]; reset: []; confirm: []; close: [] }>()
function confirm() { if (props.confirmLoading || props.confirmDisabled) return; emit('confirm'); if (props.autoClose) emit('update:show', false) }

</script>

<template>
<ShwPopup :show="show" :confirm-loading="confirmLoading" position="bottom" round closeable :z-index="zIndex" :safe-area-inset-bottom="safeAreaInsetBottom" custom-style="overflow: visible" @update:show="emit('update:show', $event)" @close="emit('close')"><div class="shw-filter-sheet"><div class="shw-filter-sheet__title">{{ title }}</div><div class="shw-filter-sheet__content"><slot /></div><div class="shw-filter-sheet__footer"><slot name="footer"><ShwButton v-if="showReset" :disabled="confirmLoading" class="shw-filter-sheet__button" block :text="resetText" @click="emit('reset')" /><ShwButton class="shw-filter-sheet__button" type="primary" block :loading="confirmLoading" :disabled="confirmDisabled" :text="confirmText" @click="confirm" /></slot></div></div></ShwPopup>
</template>

<style>

.shw-filter-sheet { display: flex; flex-direction: column; max-height: var(--shw-filter-sheet-max-height, 80vh); color: var(--shw-text-primary); }
.shw-filter-sheet__title { flex: none; padding: var(--shw-space-lg); text-align: center; font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-bold); }
.shw-filter-sheet__content { min-height: 0; overflow-y: auto; padding: var(--shw-filter-sheet-padding, var(--shw-space-md) var(--shw-space-lg)); }
/* 面板已提供内容留白：内嵌 Form 默认不再套卡片，选择器触发器加细描边；在 Form/选择器或其外层重设同名变量即可覆盖 */
.shw-filter-sheet__content {
  --shw-form-margin: 0; --shw-form-padding: 0; --shw-form-radius: 0; --shw-form-bg: transparent; --shw-form-shadow: none;
}
.shw-filter-sheet__footer { flex: none; display: flex; gap: var(--shw-space-md); padding: var(--shw-space-md) var(--shw-space-lg); border-top: 1px solid var(--shw-divider); }
.shw-filter-sheet__button { flex: 1; min-width: 0; }

</style>
