<script setup lang="ts">
import ShwIcon from '../icon/Icon.vue'
import ShwBadge from '../badge/Badge.vue'
withDefaults(defineProps<{ icon?: string; text?: string; badge?: string | number; dot?: boolean; disabled?: boolean }>(), { icon: '', text: '', badge: '', dot: false, disabled: false })
defineEmits<{ click: [event: MouseEvent] }>()
</script>
<template><button type="button" class="shw-action-bar-icon" :disabled="disabled" :aria-label="text || '操作'" @click="$emit('click', $event)"><ShwBadge :content="badge" :dot="dot" :show-zero="false"><ShwIcon v-if="icon" :name="icon" class="shw-action-bar-icon__icon" /></ShwBadge><span v-if="text" class="shw-action-bar-icon__text">{{ text }}</span></button></template>
<style>
.shw-action-bar-icon { display: flex; flex: none; flex-direction: column; align-items: center; justify-content: center; gap: var(--shw-space-xxs); min-width: var(--shw-control-height-lg); margin: 0; padding: var(--shw-space-xxs); border: 0; border-radius: var(--shw-radius-sm); background: transparent; color: var(--shw-text-primary); line-height: 1.2; }
.shw-action-bar-icon::after { border: 0; }
.shw-action-bar-icon[disabled] { color: var(--shw-text-disabled); background: transparent; }
.shw-action-bar-icon__icon { font-size: var(--shw-font-size-xl); }
.shw-action-bar-icon__text { font-size: var(--shw-font-size-xs); white-space: nowrap; }
.shw-action-bar-icon:active { background: var(--shw-bg-tertiary); }
</style>
