<script setup lang="ts">
import { computed, provide } from 'vue'
import { collapseValues, toggleCollapse, type CollapseName, type CollapseValue } from '@shwkj/shw-mui-core'
import { COLLAPSE_KEY } from './context'
const props = withDefaults(defineProps<{ modelValue?: CollapseValue; accordion?: boolean }>(), { modelValue: () => [], accordion: false })
const emit = defineEmits<{ 'update:modelValue': [CollapseValue]; change: [CollapseValue] }>()
function toggle(name: CollapseName) { const value = toggleCollapse(props.modelValue, name, props.accordion); emit('update:modelValue', value); emit('change', value) }
provide(COLLAPSE_KEY, { values: computed(() => collapseValues(props.modelValue, props.accordion)), toggle })
</script>
<template><div class="shw-collapse"><slot /></div></template>
<style>.shw-collapse { background: var(--shw-surface); }</style>
