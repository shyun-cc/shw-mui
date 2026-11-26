<script setup lang="ts">
import type { MultiPickerResult } from '@shwkj/shw-mui-core'
import type { MultiPickerProps } from './types'
import MultiPickerBase from './MultiPickerBase.vue'
withDefaults(defineProps<MultiPickerProps>(), { searchable: true, showSelectAll: true, showCancel: true })
const emit = defineEmits<{ 'update:modelValue': [values: (string | number)[]]; change: [result: MultiPickerResult]; cancel: [] }>()
</script>
<template><MultiPickerBase v-bind="$props" @update:model-value="emit('update:modelValue', $event)" @change="emit('change', $event)" @cancel="emit('cancel')" /></template>
