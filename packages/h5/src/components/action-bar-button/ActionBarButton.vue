<script setup lang="ts">
import ShwButton, { type ButtonType } from '../button/Button.vue'
withDefaults(defineProps<{ type?: ButtonType; text?: string; disabled?: boolean; loading?: boolean }>(), { type: 'primary', text: '', disabled: false, loading: false })
defineEmits<{ click: [event: MouseEvent] }>()
</script>
<template><div class="shw-action-bar-button"><ShwButton :type="type" :text="text" :disabled="disabled" :loading="loading" block round @click="$emit('click', $event)" /></div></template>
<style>.shw-action-bar-button { flex: 1; min-width: 0; display: flex; --shw-button-flex: 1; --shw-button-min-width: 0; }</style>
