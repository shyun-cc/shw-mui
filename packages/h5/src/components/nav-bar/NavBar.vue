<script setup lang="ts">
import ShwIcon from '../icon/Icon.vue'

withDefaults(
  defineProps<{
    title?: string
    leftText?: string
    rightText?: string
    leftArrow?: boolean
    leftArrowIcon?: string
    leftArrowShape?: 'default' | 'round'
    border?: boolean
    fixed?: boolean
    zIndex?: number
    capsule?: boolean
    customStyle?: string
    titleStyle?: string
  }>(),
  {
    title: '', leftText: '', rightText: '', leftArrow: false, leftArrowIcon: 'back', leftArrowShape: 'round',
    border: true, fixed: false, zIndex: 1, capsule: false, customStyle: '', titleStyle: '',
  },
)
const emit = defineEmits<{ clickLeft: [e: MouseEvent]; clickRight: [e: MouseEvent] }>()
</script>

<template>
  <div
    :class="['shw-nav-bar', { 'shw-nav-bar--border': border, 'shw-nav-bar--fixed': fixed }]"
    :style="(fixed ? `z-index: ${zIndex};` : '') + customStyle"
  >
    <div class="shw-nav-bar__left" @click="emit('clickLeft', $event)">
      <slot name="left">
        <span v-if="leftArrow" :class="['shw-nav-bar__arrow', `shw-nav-bar__arrow--${leftArrowShape}`]"><ShwIcon :name="leftArrowIcon" /></span>
        <span v-if="leftText" class="shw-nav-bar__text">{{ leftText }}</span>
      </slot>
    </div>
    <div class="shw-nav-bar__title" :style="titleStyle"><slot name="title">{{ title }}</slot></div>
    <div class="shw-nav-bar__right" @click="emit('clickRight', $event)">
      <slot name="right"><span v-if="rightText" class="shw-nav-bar__text">{{ rightText }}</span></slot>
    </div>
  </div>
</template>

<style>
.shw-nav-bar {
  position: relative; display: flex; align-items: center; height: var(--shw-nav-bar-height, calc(var(--shw-space) * 11.5));
  background: var(--shw-nav-bar-bg, var(--shw-primary)); color: var(--shw-nav-bar-color, var(--shw-text-on-primary));
}
.shw-nav-bar--fixed { position: fixed; top: 0; left: 0; width: 100%; }
.shw-nav-bar--border::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; border-bottom: 1px solid var(--shw-divider); transform: scaleY(0.5); }
.shw-nav-bar__left, .shw-nav-bar__right {
  display: flex; align-items: center; flex: 1; min-width: 0; height: 100%; padding: 0 var(--shw-space-lg); cursor: pointer;
}
.shw-nav-bar__right { justify-content: flex-end; }
.shw-nav-bar__left:active, .shw-nav-bar__right:active { opacity: 0.7; }
.shw-nav-bar__title {
  /* 标题相对整条导航栏居中，行高等于导航栏高度 */
  position: absolute; left: 50%; z-index: 1; transform: translateX(-50%); line-height: var(--shw-nav-bar-height, calc(var(--shw-space) * 11.5));
  max-width: var(--shw-nav-bar-title-max-width, calc((100% - 2 * var(--shw-space-lg)) * 0.6)); overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  font-size: var(--shw-nav-bar-title-font-size, var(--shw-font-size-xl)); font-weight: var(--shw-nav-bar-title-font-weight, var(--shw-font-weight-bold)); color: var(--shw-nav-bar-title-color, inherit);
}
.shw-nav-bar__arrow { display: inline-flex; align-items: center; justify-content: center; font-size: var(--shw-font-size-xl); }
.shw-nav-bar__arrow--round {
  width: var(--shw-nav-bar-arrow-round-size, calc(var(--shw-space) * 7));
  height: var(--shw-nav-bar-arrow-round-size, calc(var(--shw-space) * 7));
  border-radius: var(--shw-radius-round); background: var(--shw-nav-bar-arrow-bg, var(--shw-bg-tertiary));
  color: var(--shw-nav-bar-arrow-color, inherit); font-size: var(--shw-nav-bar-arrow-size, calc(var(--shw-font-size-md) + 1px));
}
.shw-nav-bar__text { margin-left: var(--shw-space-xxs); font-size: var(--shw-font-size-md); }
.shw-nav-bar__right .shw-nav-bar__text { margin: 0; }
</style>
