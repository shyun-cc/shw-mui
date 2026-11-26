<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import ShwInput from '../input/Input.vue'
import ShwLabel from '../label/Label.vue'
import { addUnit } from '../../utils/unit'

defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    clickable?: boolean
    active?: boolean
    label?: string
    labelWidth?: number | string
    labelAlign?: 'left' | 'center' | 'right' | 'top'
    required?: boolean
    colon?: boolean
    requiredPosition?: 'before' | 'after' | ''
    center?: boolean
    border?: boolean
    errorMessage?: string
    error?: boolean
  }>(),
  { clickable: false, active: false, label: '', labelWidth: '', labelAlign: 'left', required: false, colon: false, requiredPosition: '', center: false, border: false, errorMessage: '', error: false },
)
const attrs = useAttrs()
const input = ref<InstanceType<typeof ShwInput>>()
const isError = computed(() => props.error || !!props.errorMessage)
const labelStyle = computed(() => (props.labelAlign === 'top' ? {} : { width: addUnit(props.labelWidth) }))
defineExpose({ focus: () => input.value?.focus(), blur: () => input.value?.blur() })
</script>

<template>
  <div
    :class="['shw-field', `shw-field--label-${labelAlign}`, { 'shw-field--center': center, 'shw-field--border': border, 'shw-field--error': isError }, attrs.class]"
    :style="attrs.style as any"
  >
    <div v-if="$slots.label || label" class="shw-field__label" :style="labelStyle" @click="input?.focus()">
      <slot name="label"><ShwLabel class="shw-field__label-text" :required="required" :required-position="requiredPosition || 'after'" :colon="colon">{{ label }}</ShwLabel></slot>
    </div>
    <div class="shw-field__value">
      <div class="shw-field__control">
        <slot name="input">
          <ShwInput ref="input" :clickable="clickable" :active="active" v-bind="{ ...attrs, class: undefined, style: undefined }" :error="error" :error-message="errorMessage" />
        </slot>
        <div v-if="$slots.button" class="shw-field__button"><slot name="button" /></div>
      </div>
    </div>
  </div>
</template>

<style>
/* 独立 Field 卡片：圆角 8px、阴影 shadow-elevated、内边距 10px 16px、卡片间距 8px（末项 0）；24px 行高顶部对齐，标签次要色，必填号默认在后 */
.shw-field {
  position: relative; display: flex; align-items: flex-start; box-sizing: border-box; margin-bottom: var(--shw-space-sm);
  padding: var(--shw-field-card-padding, calc(var(--shw-space) * 2.5) var(--shw-space-lg));
  border-radius: var(--shw-field-card-radius, var(--shw-space-sm)); background: var(--shw-surface); box-shadow: var(--shw-shadow-elevated);
  font-size: var(--shw-font-size-md); line-height: calc(var(--shw-space) * 6);
  /* 行内控件统一为无卡片行样式（CSS 变量跨组件继承，两端一致）；输入行高 24px、顶部对齐 */
  --shw-field-bg: transparent;
  --shw-field-padding: 0;
  --shw-field-radius: 0;
  --shw-field-shadow: none;
  --shw-input-line-height: calc(var(--shw-space) * 6);
  --shw-input-height: calc(var(--shw-space) * 6);
  --shw-input-card-padding-y: 0;
  --shw-textarea-card-padding-y: 0;
  --shw-input-disabled-bg: transparent;
  --shw-picker-height: calc(var(--shw-space) * 6);
  --shw-picker-disabled-bg: transparent;
}
.shw-field:last-child { margin-bottom: 0; }
.shw-field--border::after { content: ''; position: absolute; right: 0; bottom: 0; left: var(--shw-space-lg); border-bottom: 1px solid var(--shw-divider); transform: scaleY(0.5); }
.shw-field__label { display: block; flex: none; box-sizing: border-box; width: calc(var(--shw-font-size-md) * 6.2); margin-right: var(--shw-space-md); }
.shw-field__label-text.shw-field__label-text { color: var(--shw-text-secondary); line-height: calc(var(--shw-space) * 6); }
.shw-field--label-center .shw-field__label { text-align: center; }
.shw-field--label-right .shw-field__label { text-align: right; }
.shw-field--label-top { flex-direction: column; }
.shw-field--label-top .shw-field__label { width: auto; margin-right: 0; padding-bottom: var(--shw-space-xs); }
.shw-field--center { align-items: center; }
.shw-field--error .shw-field__label-text.shw-field__label-text { color: var(--shw-error); }
.shw-field__value { flex: 1; min-width: 0; }
.shw-field__control { display: flex; align-items: center; }
.shw-field__button { flex: none; margin-left: var(--shw-space-sm); }
</style>
