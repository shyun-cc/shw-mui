<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import ShwLabel from '../label/Label.vue'
import { FORM_KEY } from '../form/context'
import { addUnit } from '../../utils/unit'

const props = withDefaults(
  defineProps<{
    label?: string; prop?: string; required?: boolean | null; labelWidth?: number | string
    labelPosition?: 'left' | 'top' | ''; errorMessage?: string; border?: boolean
    hint?: string; hideHintOnError?: boolean
    controlCard?: boolean; requiredPosition?: 'before' | 'after' | ''
  }>(),
  { hint: '', hideHintOnError: false, label: '', prop: '', required: null, labelWidth: '', labelPosition: '', errorMessage: '', border: true, controlCard: false, requiredPosition: '' },
)
const form = inject(FORM_KEY, null)
const root = ref<HTMLElement>()
const unregister = props.prop && form ? form.register(props.prop, () => root.value) : undefined
onBeforeUnmount(() => unregister?.())

const position = computed(() => props.labelPosition || form?.labelPosition.value || 'top')
/** 必填号位置：FormItem > Form > 自动（标签在上为文字后，标签在左为文字前） */
const requiredPos = computed(() => props.requiredPosition || form?.requiredPosition.value || (position.value === 'top' ? 'after' : 'before'))
const width = computed(() => props.labelWidth || form?.labelWidth.value || '')
const isRequired = computed(() => (props.required ?? (props.prop && form ? form.isRequired(props.prop) : false)))
const error = computed(() => props.errorMessage || (props.prop ? form?.errors.value[props.prop] : '') || '')
</script>

<template>
  <div ref="root" :class="['shw-form-item', `shw-form-item--${position}`, { 'shw-form-item--border': border, 'shw-form-item--error': !!error }]">
    <div v-if="$slots.label || label" class="shw-form-item__label" :style="position === 'left' && width ? { width: addUnit(width) } : undefined">
      <slot name="label"><ShwLabel
          class="shw-form-item__label-text" :required="isRequired" :required-position="requiredPos"
          :colon="form?.colon.value ?? false"
        >{{ label }}</ShwLabel></slot>
    </div>
    <div class="shw-form-item__value">
      <div :class="['shw-form-item__control', { 'shw-form-item__control--card': controlCard }]"><slot /></div>
      <div v-if="(hint || $slots.hint) && !(hideHintOnError && error)" class="shw-form-item__hint"><slot name="hint">{{ hint }}</slot></div>
      <div v-if="error" class="shw-form-item__error">{{ error }}</div>
    </div>
  </div>
</template>

<style>
.shw-form-item {
  position: relative; display: flex; align-items: flex-start; box-sizing: border-box;
  padding: var(--shw-form-item-padding, var(--shw-space-xs) var(--shw-space-lg)); background: var(--shw-form-item-bg, var(--shw-surface));
  /* 标签在左：行内控件为无卡片行样式（CSS 变量跨组件继承，两端一致）；使用方经 --shw-form-item-field-* 改写，不会被这里覆盖 */
  --shw-field-bg: var(--shw-form-item-field-bg, transparent);
  --shw-field-padding: var(--shw-form-item-field-padding, 0);
  --shw-field-radius: var(--shw-form-item-field-radius, 0);
  --shw-field-shadow: var(--shw-form-item-field-shadow, none);
  /* 表单灰底控件区内开关关闭态加深，避免与底色相同而不可见（#315） */
  --shw-switch-inactive-bg: var(--shw-form-item-switch-inactive-bg, var(--shw-text-disabled));
}
.shw-form-item + .shw-form-item { margin-top: var(--shw-form-item-gap, 0); }
.shw-form-item--border::after { content: ''; position: absolute; right: 0; bottom: 0; left: var(--shw-form-item-divider-inset, var(--shw-space-lg)); border-bottom: 1px solid var(--shw-form-item-divider-color, var(--shw-divider)); transform: scaleY(0.5); }
.shw-form-item__label { flex: none; box-sizing: border-box; width: calc(var(--shw-font-size-md) * 6.2); min-height: var(--shw-control-height-md); padding-right: var(--shw-space-md); display: flex; align-items: center; }
.shw-form-item__label-text.shw-form-item__label-text { color: var(--shw-form-item-label-color, var(--shw-text-primary)); }
.shw-form-item--error .shw-form-item__label-text.shw-form-item__label-text { color: var(--shw-form-item-label-error-color, var(--shw-error)); }
.shw-form-item__value { flex: 1; min-width: 0; }
.shw-form-item__control { display: flex; align-items: center; min-height: var(--shw-control-height-md); }
.shw-form-item__control > * { flex: 1; min-width: 0; }
.shw-form-item__error { margin-top: var(--shw-form-item-error-margin-top, 0); padding-bottom: var(--shw-form-item-error-padding-bottom, var(--shw-space-xxs)); color: var(--shw-error); font-size: var(--shw-form-item-error-font-size, var(--shw-font-size-xs)); line-height: var(--shw-form-item-error-line-height); }
/* 非输入类控件（选项组、只读展示）的控件区卡片；行内模式下 field-bg 为透明 */
.shw-form-item__control--card { box-sizing: border-box; min-height: calc(var(--shw-space) * 7); padding: calc(var(--shw-space) * 2.5) var(--shw-space-lg); border-radius: var(--shw-field-radius, var(--shw-radius)); background: var(--shw-field-bg); box-shadow: var(--shw-field-shadow, none); }

/* 标签在左：行内控件回到无卡片行样式，行高与控件高度保持 control-height-md（Input / 选择器默认是卡片取值）；均可经 --shw-form-item-* 改写 */
.shw-form-item--left {
  --shw-input-card-padding-y: var(--shw-form-item-input-padding-y, 0);
  --shw-input-height: var(--shw-form-item-input-height, var(--shw-control-height-md));
  --shw-picker-height: var(--shw-form-item-picker-height, var(--shw-control-height-md));
  --shw-textarea-padding: var(--shw-form-item-textarea-padding, var(--shw-space-sm) 0);
  --shw-textarea-card-padding-y: var(--shw-form-item-textarea-card-padding-y, 0);
  --shw-input-disabled-bg: var(--shw-form-item-disabled-bg, transparent);
  --shw-picker-disabled-bg: var(--shw-form-item-disabled-bg, transparent);
}

/* 标签在上：项间 12px、无行背景与分割线；标签高 28px、次要色；控件为灰底圆角卡片（Input / 选择器默认即旧版卡片取值，这里只下发底色、圆角、阴影、触发器高与禁用样式，均可由 --shw-form-item-* 改写） */
.shw-form-item.shw-form-item--top {
  display: block; padding: var(--shw-form-item-padding, 0); background: var(--shw-form-item-bg, transparent);
  --shw-field-bg: var(--shw-form-item-field-bg, var(--shw-bg-tertiary));
  --shw-field-padding: var(--shw-form-item-field-padding, var(--shw-space-lg));
  --shw-field-radius: var(--shw-form-item-field-radius, var(--shw-space-sm));
  --shw-field-shadow: var(--shw-form-item-field-shadow, var(--shw-shadow-elevated));
  --shw-picker-height: var(--shw-form-item-picker-height, calc(var(--shw-space) * 10));
  --shw-picker-disabled-opacity: var(--shw-form-item-disabled-opacity, 1);
  --shw-picker-disabled-bg: var(--shw-form-item-disabled-bg, var(--shw-bg-disabled));
  --shw-picker-disabled-color: var(--shw-form-item-disabled-color, var(--shw-text-disabled));
}
.shw-form-item + .shw-form-item--top { margin-top: var(--shw-form-item-gap, var(--shw-space-md)); }
.shw-form-item--top.shw-form-item--border::after { border-bottom-color: var(--shw-form-item-divider-color, transparent); }
.shw-form-item--top .shw-form-item__label { display: block; width: auto; min-height: 0; padding: var(--shw-form-item-top-label-padding, 0); }
.shw-form-item--top .shw-form-item__label-text.shw-form-item__label-text {
  display: flex; align-items: center; box-sizing: border-box; height: var(--shw-form-item-top-label-height, calc(var(--shw-space) * 7));
  margin: 0 calc(var(--shw-space) * 1.5) calc(var(--shw-space) * 1.5) 0; padding: 0 var(--shw-space-xxs); overflow: hidden;
  line-height: var(--shw-form-item-top-label-height, calc(var(--shw-space) * 7)); color: var(--shw-form-item-label-color, var(--shw-text-secondary));
}
.shw-form-item--top.shw-form-item--error .shw-form-item__label-text.shw-form-item__label-text { color: var(--shw-form-item-label-error-color, var(--shw-text-secondary)); }
.shw-form-item--top .shw-form-item__control { display: block; min-height: 0; }
.shw-form-item--top .shw-form-item__error {
  margin-top: var(--shw-form-item-error-margin-top, var(--shw-space-xs)); padding-bottom: var(--shw-form-item-error-padding-bottom, 0);
  font-size: var(--shw-form-item-error-font-size, var(--shw-font-size-sm)); line-height: var(--shw-form-item-error-line-height, var(--shw-space-lg));
}

.shw-form-item__hint { margin-top: var(--shw-space-xs); margin-bottom: var(--shw-space-xs); color: var(--shw-text-hint); font-size: var(--shw-font-size-xs); overflow-wrap: anywhere; }
</style>
