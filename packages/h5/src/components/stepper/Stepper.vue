<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { stepperNext, stepperState } from '@shwkj/shw-mui-core'
import ShwIcon from '../icon/Icon.vue'
const props = withDefaults(defineProps<{ modelValue?: number; min?: number; max?: number; step?: number; integer?: boolean; disabled?: boolean; inputDisabled?: boolean; unit?: string }>(), { modelValue: 1, min: 1, max: Number.MAX_SAFE_INTEGER, step: 1, integer: false, disabled: false, inputDisabled: false, unit: '' })
const emit = defineEmits<{ 'update:modelValue': [number]; change: [number]; overlimit: [source: 'minus' | 'plus' | 'input'] }>()
const state = computed(() => stepperState(props.modelValue, props)), text = ref('')
watch(state, value => { text.value = String(value.value) }, { immediate: true })
function apply(next: ReturnType<typeof stepperState>, source: 'minus' | 'plus' | 'input') { if (!next.valid) return; text.value = String(next.value); if (next.overlimit) emit('overlimit', source); if (next.value !== props.modelValue) { emit('update:modelValue', next.value); emit('change', next.value) } }
function move(direction: -1 | 1) { if (props.disabled || (direction < 0 ? state.value.minusDisabled : state.value.plusDisabled)) return; apply(stepperNext(state.value.value, direction, props), direction < 0 ? 'minus' : 'plus') }
function commit() { if (props.disabled || props.inputDisabled || !text.value.trim() || !Number.isFinite(Number(text.value))) { text.value = String(state.value.value); return }; apply(stepperState(Number(text.value), props), 'input') }
</script>
<template>
 <div class="shw-stepper">
  <button type="button" class="shw-stepper__button" aria-label="减少" :disabled="disabled || state.minusDisabled" @click="move(-1)"><ShwIcon name="arrow-left" /></button>
  <input v-model="text" class="shw-stepper__input" :inputmode="integer ? 'numeric' : 'decimal'" aria-label="数值" :disabled="disabled || inputDisabled || !state.valid" @blur="commit" @keydown.enter="commit" />
  <button type="button" class="shw-stepper__button" aria-label="增加" :disabled="disabled || state.plusDisabled" @click="move(1)"><ShwIcon name="arrow-right" /></button>
  <span v-if="unit" class="shw-stepper__unit">{{ unit }}</span>
 </div>
</template>
<style>
.shw-stepper { display: inline-flex; align-items: center; gap: var(--shw-space-xs); color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-stepper__button { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; width: var(--shw-control-height-sm); height: var(--shw-control-height-sm); padding: 0; margin: 0; border: 0; border-radius: var(--shw-radius-sm); background: var(--shw-bg-secondary); color: var(--shw-text-primary); font: inherit; }
.shw-stepper__button::after { border: 0; }
.shw-stepper__button[disabled] { color: var(--shw-text-disabled); background: var(--shw-bg-disabled); }
.shw-stepper__input { box-sizing: border-box; width: calc(var(--shw-control-height-lg) * 1.5); height: var(--shw-control-height-sm); padding: 0 var(--shw-space-xs); border: 0; border-radius: var(--shw-radius-sm); background: var(--shw-field-bg); color: inherit; font: inherit; text-align: center; }
.shw-stepper__unit { color: var(--shw-text-secondary); }
</style>
