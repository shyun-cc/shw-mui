<script setup lang="ts">
import { computed, provide } from 'vue'
import { addUnit } from '../../utils/unit'
import { GRID_KEY } from './context'
const props = withDefaults(defineProps<{ column?: number; border?: boolean; square?: boolean; gutter?: number | string; clickable?: boolean }>(), { column: 4, border: true, square: false, gutter: 0, clickable: false })
provide(GRID_KEY, computed(() => ({ border: props.border, square: props.square, clickable: props.clickable })))
const style = computed(() => {
 const columns = Number.isFinite(props.column) && props.column >= 1 ? Math.floor(props.column) : 4
 const gap = addUnit(props.gutter) || '0px'
 return { '--shw-grid-gap': gap, '--shw-grid-item-width': `calc((100% - ${gap} * ${columns - 1}) / ${columns})` }
})
</script>
<template><div class="shw-grid" :style="style"><slot /></div></template>
<style>.shw-grid { display: flex; flex-wrap: wrap; gap: var(--shw-grid-gap, 0); }</style>
