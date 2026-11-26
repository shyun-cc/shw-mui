<script setup lang="ts">
import { computed } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import ShwLoading from '../loading/Loading.vue'

export type ButtonType = 'default' | 'primary' | 'success' | 'warning' | 'danger'
export type ButtonSize = 'large' | 'normal' | 'small' | 'mini'

const props = withDefaults(
  defineProps<{
    name?: string | number
    openType?: string
    phoneNumberNoQuotaToast?: boolean
    sessionFrom?: string
    sendMessageTitle?: string
    sendMessagePath?: string
    sendMessageImg?: string
    showMessageCard?: boolean
    appParameter?: string
    lang?: string
    variant?: 'default' | 'text'
    text?: string
    type?: ButtonType
    size?: ButtonSize
    icon?: string
    iconPosition?: 'left' | 'right'
    color?: string
    block?: boolean
    plain?: boolean
    round?: boolean
    square?: boolean
    hairline?: boolean
    loading?: boolean
    loadingText?: string
    loadingType?: 'circular' | 'spinner'
    disabled?: boolean
    nativeType?: 'button' | 'submit' | 'reset'
  }>(),
  {
    name: '', variant: 'default', text: '', type: 'default', size: 'normal', icon: '', iconPosition: 'left', color: '',
    block: false, plain: false, round: false, square: false, hairline: false,
    loading: false, loadingText: '', loadingType: 'circular', disabled: false, nativeType: 'button',
  },
)
const emit = defineEmits<{ click: [event: MouseEvent, name: string | number] }>()

const classes = computed(() => [
  'shw-button',
  `shw-button--${props.type}`,
  `shw-button--${props.size}`,
  {
    'shw-button--text': props.variant === 'text',
    'shw-button--plain': props.plain,
    'shw-button--block': props.block,
    'shw-button--round': props.round && !props.square,
    'shw-button--square': props.square,
    'shw-button--hairline': props.hairline,
    'shw-button--disabled': props.disabled,
    'shw-button--loading': props.loading,
  },
])
const style = computed(() => {
  if (props.variant === 'text') return { background: 'transparent', borderColor: 'transparent', color: props.disabled ? 'var(--shw-text-disabled)' : props.color || `var(--shw-${props.type === 'default' ? 'text-primary' : props.type === 'danger' ? 'error' : props.type})` }
  if (!props.color) return undefined
  return props.plain
    ? { color: props.color, borderColor: props.color }
    : { background: props.color, borderColor: props.color, color: 'var(--shw-text-on-primary)' }
})
function onClick(e: MouseEvent) {
  if (props.disabled || props.loading) return
  emit('click', e, props.name)
}
</script>

<template>
  <button :class="classes" :style="style" :type="nativeType" :disabled="disabled" @click="onClick">
    <span class="shw-button__content" :style="variant === 'text' ? { color: 'inherit' } : undefined">
      <ShwLoading v-if="loading" class="shw-button__loading" :type="loadingType" size="1.2em" color="currentColor" />
      <ShwIcon v-else-if="icon && iconPosition === 'left'" class="shw-button__icon" :name="icon" />
      <span v-if="loading && loadingText" class="shw-button__text">{{ loadingText }}</span>
      <span v-else-if="$slots.default || text" class="shw-button__text"><slot>{{ text }}</slot></span>
      <ShwIcon v-if="!loading && icon && iconPosition === 'right'" class="shw-button__icon shw-button__icon--right" :name="icon" />
    </span>
  </button>
</template>

<style>
.shw-button {
  position: relative; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  margin: 0; height: var(--shw-control-height-md); padding: 0 var(--shw-space-lg);
  font-size: var(--shw-font-size-md); font-weight: var(--shw-button-font-weight, var(--shw-font-weight-regular)); line-height: 1.2;
  -webkit-font-smoothing: var(--shw-button-font-smoothing, auto);
  border: 1px solid var(--shw-border); border-radius: var(--shw-radius);
  background: var(--shw-surface); color: var(--shw-text-primary);
  cursor: pointer; -webkit-appearance: none; appearance: none; -webkit-tap-highlight-color: transparent;
  transition: background-color 0.15s, opacity 0.15s;
}
.shw-button:active:not(.shw-button--disabled):not(.shw-button--loading) { background: var(--shw-bg-tertiary); }
.shw-button__content { display: inline-flex; align-items: center; min-width: 0; }
.shw-button__text { min-width: 0; overflow: var(--shw-button-text-overflow, hidden); white-space: nowrap; text-overflow: ellipsis; }
.shw-button__icon, .shw-button__loading { margin-right: var(--shw-space-xxs); }
.shw-button__icon--right { margin: 0 0 0 var(--shw-space-xxs); }

.shw-button--large { height: var(--shw-control-height-lg); padding: 0 var(--shw-space-lg); font-size: var(--shw-font-size-lg); }
.shw-button--small { height: var(--shw-control-height-sm); padding: 0 var(--shw-space-sm); font-size: var(--shw-font-size-sm); }
.shw-button--mini { height: var(--shw-control-height-xs); padding: 0 var(--shw-space-xs); font-size: var(--shw-font-size-xs); }
.shw-button--block { display: flex; width: 100%; }
.shw-button--round { border-radius: var(--shw-radius-round); }
.shw-button--square { border-radius: 0; }

.shw-button--primary { background: var(--shw-primary); border-color: var(--shw-primary); color: var(--shw-text-on-primary); }
.shw-button--primary:active:not(.shw-button--disabled):not(.shw-button--loading) { background: var(--shw-primary-active); border-color: var(--shw-primary-active); }
.shw-button--success { background: var(--shw-success); border-color: var(--shw-success); color: var(--shw-text-on-success); }
.shw-button--success:active:not(.shw-button--disabled):not(.shw-button--loading) { background: var(--shw-success-active); border-color: var(--shw-success-active); }
.shw-button--warning { background: var(--shw-warning); border-color: var(--shw-warning); color: var(--shw-text-on-warning); }
.shw-button--warning:active:not(.shw-button--disabled):not(.shw-button--loading) { background: var(--shw-warning-active); border-color: var(--shw-warning-active); }
.shw-button--danger { background: var(--shw-error); border-color: var(--shw-error); color: var(--shw-text-on-error); }
.shw-button--danger:active:not(.shw-button--disabled):not(.shw-button--loading) { background: var(--shw-error-active); border-color: var(--shw-error-active); }

.shw-button--plain { background: var(--shw-surface); }
.shw-button--plain:active:not(.shw-button--disabled):not(.shw-button--loading) { background: var(--shw-bg-tertiary); }
.shw-button--plain.shw-button--primary { color: var(--shw-primary); border-color: var(--shw-primary); }
.shw-button--plain.shw-button--success { color: var(--shw-success); border-color: var(--shw-success); }
.shw-button--plain.shw-button--warning { color: var(--shw-warning); border-color: var(--shw-warning); }
.shw-button--plain.shw-button--danger { color: var(--shw-error); border-color: var(--shw-error); }

/* 禁用：保持普通态底色/边框/文字，整颗按钮以 0.5 透明度与承载背景叠加（含渐变背景） */
.shw-button--disabled { cursor: not-allowed; opacity: 0.5; }
/* 实底禁用文字可单独指定（默认同普通态文字） */
.shw-button--primary.shw-button--disabled .shw-button__content,
.shw-button--success.shw-button--disabled .shw-button__content,
.shw-button--warning.shw-button--disabled .shw-button__content,
.shw-button--danger.shw-button--disabled .shw-button__content { color: var(--shw-button-disabled-blend-text, inherit); }
.shw-button--plain.shw-button--disabled { background: transparent; }
.shw-button--loading { cursor: default; }

/* 细边框：1px 伪元素缩放为物理 0.5px */
.shw-button--hairline { border-width: 0; }
.shw-button--hairline::after {
  content: ''; position: absolute; top: 0; left: 0; width: 200%; height: 200%; box-sizing: border-box;
  border: 1px solid currentColor; border-radius: inherit; transform: scale(0.5); transform-origin: 0 0; pointer-events: none;
}
.shw-button--hairline.shw-button--default::after { border-color: var(--shw-border); }
.shw-button--hairline.shw-button--round::after { border-radius: var(--shw-radius-round); }
.shw-button--text { padding-left: var(--shw-space-xs); padding-right: var(--shw-space-xs); }
.shw-button--text.shw-button--hairline::after { border: 0; }
</style>
