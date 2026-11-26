<script setup lang="ts">

import { computed, ref, watch, onBeforeUnmount } from 'vue'
import ShwLoading from '../loading/Loading.vue'
import { showToast } from '../feedback'
import { addUnit } from '../../utils/unit'
export type SwitchValue = boolean | string | number
const props = withDefaults(defineProps<{ ariaLabel?: string; modelValue?: SwitchValue; activeValue?: SwitchValue; inactiveValue?: SwitchValue; disabled?: boolean; loading?: boolean; size?: string | number; beforeChange?: (next: SwitchValue) => boolean | void | Promise<boolean | void> }>(), { ariaLabel: '开关', modelValue: false, activeValue: true, inactiveValue: false, disabled: false, loading: false, size: '' })
const emit = defineEmits<{ 'update:modelValue': [value: SwitchValue]; change: [value: SwitchValue]; 'change-error': [error: unknown] }>()
const checked = computed(() => props.modelValue === props.activeValue), pending = ref(false)
let alive = true, revision = 0
watch(() => [props.modelValue, props.activeValue, props.inactiveValue, props.disabled, props.loading, props.beforeChange], () => { revision++ }, { flush: 'sync' })
onBeforeUnmount(() => { alive = false; revision++ })
async function toggle() {
  if (props.disabled || props.loading || pending.value) return
  const requestRevision = revision
  const activeValue = props.activeValue, inactiveValue = props.inactiveValue
  const next = checked.value ? inactiveValue : activeValue
  pending.value = true
  try {
    const accepted = props.beforeChange ? await props.beforeChange(next) : true
    if (accepted === false || !alive || props.disabled || props.loading || revision !== requestRevision) return
    emit('update:modelValue', next); emit('change', next)
  } catch (error) { if (alive && revision === requestRevision) { showToast({ title: '切换失败' }); emit('change-error', error) } }
  finally { if (alive) pending.value = false }
}

</script>

<template>
<button type="button" role="switch" :aria-label="ariaLabel" :aria-checked="checked" :disabled="disabled || loading || pending" :class="['shw-switch', { 'shw-switch--on': checked, 'shw-switch--disabled': disabled }]" :style="size === '' ? undefined : { '--shw-switch-size': addUnit(size) }" @click="toggle"><span class="shw-switch__thumb"><ShwLoading v-if="loading || pending" size="calc(var(--shw-switch-unit) * 0.55)" /></span></button>
</template>

<style>

.shw-switch { --shw-switch-unit: var(--shw-switch-size, calc(var(--shw-control-height-md) * 0.7)); display: inline-flex; align-items: center; box-sizing: border-box; flex: none; width: calc(var(--shw-switch-unit) * 1.8); height: var(--shw-switch-unit); padding: var(--shw-space-xxs); border: 0; margin: 0; border-radius: var(--shw-radius-round); background: var(--shw-switch-inactive-bg, var(--shw-bg-tertiary)); cursor: pointer; transition: background var(--shw-switch-transition, 0.2s); }
.shw-switch.shw-switch { flex: none; }
.shw-switch--on { background: var(--shw-switch-active-bg, var(--shw-primary)); }
.shw-switch--disabled { opacity: 0.5; cursor: default; }
.shw-switch__thumb { display: flex; align-items: center; justify-content: center; width: calc(var(--shw-switch-unit) - var(--shw-space-xxs) * 2); height: calc(var(--shw-switch-unit) - var(--shw-space-xxs) * 2); border-radius: var(--shw-radius-round); background: var(--shw-switch-thumb-bg, var(--shw-surface)); box-shadow: var(--shw-shadow); color: var(--shw-primary); transition: transform var(--shw-switch-transition, 0.2s); }
.shw-switch--on .shw-switch__thumb { transform: translateX(calc(var(--shw-switch-unit) * 0.8)); }

</style>
