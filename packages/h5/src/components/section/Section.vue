<script setup lang="ts">
import ShwNoticeBar from '../notice-bar/NoticeBar.vue'
withDefaults(
  defineProps<{ notice?: string; title?: string; full?: boolean; card?: boolean }>(),
  { notice: '', title: '', full: false, card: true },
)
</script>

<template>
  <section :class="['shw-section', { 'shw-section--full': full, 'shw-section--card': card }]">
    <div v-if="title || $slots.title || $slots.extra" class="shw-section__head">
      <div class="shw-section__title"><slot name="title">{{ title }}</slot></div>
      <div class="shw-section__extra"><slot name="extra" /></div>
    </div>
    <div class="shw-section__body"><slot name="notice"><ShwNoticeBar v-if="notice" :text="notice" wrapable /></slot><slot /></div>
  </section>
</template>

<style>
/* 区块：页面左右内边距 section-page-inset（默认 12px）、区块间 24px；标题栏左侧 3px 主色竖条，15px 粗体 text-primary */
.shw-section { margin: var(--shw-section-margin, 0 0 var(--shw-space-xl)); padding: 0 var(--shw-section-page-inset, var(--shw-space-md)); }
.shw-section--full { margin-left: 0; margin-right: 0; padding-left: 0; padding-right: 0; }
.shw-section__head { display: flex; align-items: center; justify-content: space-between; padding: var(--shw-section-head-padding, 0 0 var(--shw-space-md)); }
.shw-section--full .shw-section__head { padding-left: var(--shw-section-page-inset, var(--shw-space-md)); padding-right: var(--shw-section-page-inset, var(--shw-space-md)); }
.shw-section__title {
  flex: 1; padding-left: var(--shw-section-title-bar-gap, calc(var(--shw-space) * 1.5)); border-left: var(--shw-section-title-bar-width, calc(var(--shw-space) * 0.75)) solid var(--shw-section-title-bar-color, var(--shw-primary));
  color: var(--shw-section-title-color, var(--shw-text-primary)); font-size: var(--shw-section-title-font-size, calc(var(--shw-font-size-md) + 1px));
  font-weight: var(--shw-section-title-font-weight, var(--shw-font-weight-bold)); line-height: var(--shw-section-title-line-height, calc(var(--shw-space) * 5.25));
}
.shw-section__extra { color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); }
.shw-section--card .shw-section__body { overflow: hidden; border-radius: var(--shw-radius); background: var(--shw-surface); }
.shw-section--card.shw-section--full .shw-section__body { border-radius: 0; }
</style>
