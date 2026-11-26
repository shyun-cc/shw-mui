<script setup lang="ts">
import { useId } from 'vue'
import ShwIcon from '../icon/Icon.vue'
const props = withDefaults(defineProps<{ modelValue?: boolean; disabled?: boolean; shape?: 'round' | 'square'; indeterminate?: boolean; labelDisabled?: boolean; ariaLabel?: string }>(), { modelValue: false, disabled: false, shape: 'round', indeterminate: false, labelDisabled: false, ariaLabel: '' })
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; change: [value: boolean] }>()
const labelId = useId()
function toggle() {
  if (props.disabled) return
  const next = !props.modelValue
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <div :class="['shw-checkbox', 'shw-checkbox--' + shape, { 'shw-checkbox--checked': modelValue, 'shw-checkbox--mixed': indeterminate, 'shw-checkbox--disabled': disabled }]">
    <button type="button" class="shw-checkbox__mark" role="checkbox" :aria-checked="indeterminate ? 'mixed' : modelValue" :disabled="disabled" :aria-label="ariaLabel || ($slots.default ? undefined : '勾选')" :aria-labelledby="!ariaLabel && $slots.default ? labelId : undefined" @click="toggle">
      <span v-if="indeterminate" class="shw-checkbox__partial" />
      <ShwIcon v-else-if="modelValue" name="check" />
    </button>
    <span v-if="$slots.default" :id="labelId" class="shw-checkbox__label" @click="!labelDisabled && toggle()"><slot /></span>
  </div>
</template>

<style>

.shw-checkbox { display: inline-flex; align-items: center; gap: var(--shw-space-sm); color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-checkbox--disabled { opacity: 0.5; }
.shw-checkbox__mark { display: inline-flex; align-items: center; justify-content: center; flex: none; box-sizing: border-box; width: var(--shw-checkbox-size, calc(var(--shw-font-size-md) * 1.3)); height: var(--shw-checkbox-size, calc(var(--shw-font-size-md) * 1.3)); padding: 0; margin: 0; border: 1px solid var(--shw-checkbox-border-color, var(--shw-text-disabled)); border-radius: var(--shw-radius-round); background: var(--shw-surface); color: var(--shw-text-on-primary); cursor: pointer; }
.shw-checkbox--square .shw-checkbox__mark { border-radius: var(--shw-radius-sm); }
.shw-checkbox--checked .shw-checkbox__mark, .shw-checkbox--mixed .shw-checkbox__mark { background: var(--shw-checkbox-checked-bg, var(--shw-primary)); border-color: var(--shw-primary); }
.shw-checkbox__partial { width: 60%; height: var(--shw-space-xxs); border-radius: var(--shw-radius-round); background: var(--shw-text-on-primary); }
.shw-checkbox__label { cursor: pointer; overflow-wrap: anywhere; }

.shw-checkbox--disabled .shw-checkbox__mark, .shw-checkbox--disabled .shw-checkbox__label { cursor: default; }

</style>
