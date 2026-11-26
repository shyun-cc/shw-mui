<script setup lang="ts">
import type { MultiPickerResult } from '@shwkj/shw-mui-core'
import type { MultiPickerProps } from '../multi-picker/types'
import MultiPickerBase from '../multi-picker/MultiPickerBase.vue'
withDefaults(defineProps<MultiPickerProps>(), { searchable: true, showSelectAll: true, showCancel: true })
const emit = defineEmits<{ 'update:modelValue': [values: (string | number)[]]; change: [result: MultiPickerResult]; cancel: [] }>()
</script>
<template><MultiPickerBase v-bind="$props" tree @update:model-value="emit('update:modelValue', $event)" @change="emit('change', $event)" @cancel="emit('cancel')" /></template>
