<script setup lang="ts">
import { computed } from 'vue'
import { tagColorStyle } from '@shwkj/shw-mui-core'
import ShwIcon from '../icon/Icon.vue'
export type TagType = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
export type TagVariant = 'plain' | 'light' | 'solid' | 'text'
export type TagSize = 'small' | 'medium'

const props = withDefaults(defineProps<{ color?: string; textColor?: string; closeable?: boolean; type?: TagType; variant?: TagVariant; size?: TagSize; round?: boolean; dot?: boolean }>(), {
  color: '', textColor: '', closeable: false, type: 'default', variant: 'light', size: 'medium', round: false, dot: false,
})
const emit = defineEmits<{ close: [] }>()
const style = computed(() => tagColorStyle(props.color, props.textColor, props.variant))
</script>

<template>
  <span :style="style" :class="['shw-tag', `shw-tag--${type}`, `shw-tag--${variant}`, `shw-tag--${size}`, { 'shw-tag--round': round }]"><span v-if="dot" class="shw-tag__dot" aria-hidden="true" /><span class="shw-tag__content"><slot /></span><button v-if="closeable" type="button" class="shw-tag__close" aria-label="关闭标签" @click.stop="emit('close')"><ShwIcon name="close" /></button></span>
</template>

<style>
.shw-tag {
  --shw-tag-tone: var(--shw-text-secondary); --shw-tag-light: var(--shw-bg-tertiary);
  --shw-tag-on: var(--shw-surface); --shw-tag-outline: var(--shw-border);
  display: inline-flex; box-sizing: border-box; align-items: center; justify-content: center; max-width: 100%;
  padding: var(--shw-space-xxs) var(--shw-space-xs); overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  border: 1px solid var(--shw-tag-border, transparent); border-radius: var(--shw-tag-radius, var(--shw-radius-sm));
  background: var(--shw-tag-bg, var(--shw-tag-light)); color: var(--shw-tag-color, var(--shw-tag-tone));
  font-size: var(--shw-tag-font-size, var(--shw-font-size-xs)); line-height: 1.2;
}
.shw-tag--medium { padding: var(--shw-space-xs) var(--shw-space-sm); font-size: var(--shw-tag-font-size, var(--shw-font-size-sm)); }
.shw-tag--round { border-radius: var(--shw-tag-radius, var(--shw-radius-round)); }
.shw-tag--primary { --shw-tag-tone: var(--shw-primary); --shw-tag-light: var(--shw-primary-light); --shw-tag-on: var(--shw-text-on-primary); --shw-tag-outline: var(--shw-primary); }
.shw-tag--success { --shw-tag-tone: var(--shw-success); --shw-tag-light: var(--shw-success-light); --shw-tag-on: var(--shw-text-on-success); --shw-tag-outline: var(--shw-success); }
.shw-tag--warning { --shw-tag-tone: var(--shw-warning); --shw-tag-light: var(--shw-warning-light); --shw-tag-on: var(--shw-text-on-warning); --shw-tag-outline: var(--shw-warning); }
.shw-tag--danger { --shw-tag-tone: var(--shw-error); --shw-tag-light: var(--shw-error-light); --shw-tag-on: var(--shw-text-on-error); --shw-tag-outline: var(--shw-error); }
/* default 浅底：中性底色在暗色下接近卡片，加细描边保证可辨（#315） */
.shw-tag--default.shw-tag--light { border-color: var(--shw-tag-border, var(--shw-border)); }
.shw-tag--plain { border-color: var(--shw-tag-border, var(--shw-tag-outline)); background: var(--shw-tag-bg, var(--shw-surface)); }
.shw-tag--solid { background: var(--shw-tag-bg, var(--shw-tag-tone)); color: var(--shw-tag-color, var(--shw-tag-on)); }
.shw-tag__content { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

.shw-tag__dot { flex: none; width: var(--shw-tag-dot-size, calc(var(--shw-space) * 1.5)); height: var(--shw-tag-dot-size, calc(var(--shw-space) * 1.5)); margin-right: var(--shw-tag-dot-gap, var(--shw-space-xs)); border-radius: var(--shw-radius-round); background: var(--shw-tag-dot-color, currentColor); }
.shw-tag--text { padding: 0; background: var(--shw-tag-bg, transparent); border-color: var(--shw-tag-border, transparent); }

.shw-tag--info { --shw-tag-tone: var(--shw-info); --shw-tag-light: var(--shw-info-light); --shw-tag-on: var(--shw-text-on-info); --shw-tag-outline: var(--shw-info); }
.shw-tag__close { display: inline-flex; flex: none; align-items: center; padding: 0; margin: 0 0 0 var(--shw-space-xs); border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
</style>
