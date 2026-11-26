<script setup lang="ts">
import { computed, provide } from 'vue'
import ShwRadio from '../radio/Radio.vue'
import { RADIO_GROUP_KEY, type RadioType, type RadioValue } from './context'
export interface RadioOption { value: RadioValue; label: string; description?: string; disabled?: boolean }
const props = withDefaults(defineProps<{ modelValue?: RadioValue | null; options?: RadioOption[]; direction?: 'horizontal' | 'vertical'; type?: RadioType; allowCancel?: boolean; disabled?: boolean; columns?: number; shape?: 'round' | 'square' }>(), { modelValue: null, options: () => [], direction: 'horizontal', type: 'default', allowCancel: false, disabled: false, columns: 0, shape: 'round' })
const gridStyle = computed(() => Number.isFinite(props.columns) && props.columns >= 1 ? { display: 'grid', gridTemplateColumns: `repeat(${Math.floor(props.columns)}, minmax(0, 1fr))`, width: '100%' } : undefined)
const emit = defineEmits<{ 'update:modelValue': [value: RadioValue | null]; change: [value: RadioValue | null] }>()
function select(name: RadioValue) {
 if (props.disabled || props.options.find(item => item.value === name)?.disabled || (props.modelValue === name && !props.allowCancel)) return false
 const value = props.modelValue === name ? null : name
 emit('update:modelValue', value); emit('change', value); return true
}
provide(RADIO_GROUP_KEY, { value: computed(() => props.modelValue), disabled: computed(() => props.disabled), type: computed(() => props.type), select })
</script>
<template>
 <div :class="['shw-radio-group', `shw-radio-group--${direction}`, `shw-radio-group--${type}`, `shw-radio-group--${shape}`]" :style="gridStyle" role="radiogroup">
  <template v-if="options.length"><ShwRadio v-for="item in options" :key="item.value" :name="item.value" :label="item.label" :description="item.description" :disabled="item.disabled" /></template><slot v-else />
 </div>
</template>
<style>
.shw-radio-group { display: flex; flex-wrap: wrap; gap: var(--shw-radio-group-gap, var(--shw-space-md)); }
.shw-radio-group--vertical { flex-direction: column; align-items: stretch; }
.shw-radio-group--cell { gap: 0; }
/* 按钮式：默认药丸（shape=round）、间距 space-sm；shape=square 为小圆角 */
.shw-radio-group--button { gap: var(--shw-radio-group-gap, var(--shw-space-sm)); }
.shw-radio-group--square { --shw-radio-button-shape-radius: var(--shw-radius-sm); }
</style>
