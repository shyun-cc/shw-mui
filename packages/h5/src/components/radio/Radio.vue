<script setup lang="ts">
import { computed, inject } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import { RADIO_GROUP_KEY, type RadioValue } from '../radio-group/context'
const props = withDefaults(defineProps<{ modelValue?: boolean; name?: RadioValue | null; label?: string; description?: string; disabled?: boolean; allowCancel?: boolean }>(), { modelValue: false, name: null, label: '', description: '', disabled: false, allowCancel: false })
const emit = defineEmits<{ 'update:modelValue': [boolean]; change: [boolean] }>()
const group = inject(RADIO_GROUP_KEY, null)
const grouped = computed(() => !!group && props.name !== null)
const checked = computed(() => grouped.value ? group!.value.value === props.name : props.modelValue)
const disabled = computed(() => props.disabled || (grouped.value && group!.disabled.value))
const type = computed(() => grouped.value ? group!.type.value : 'default')
function select() {
 if (disabled.value) return
 if (grouped.value) { if (!group!.select(props.name!)) return }
 else { if (checked.value && !props.allowCancel) return; emit('update:modelValue', !checked.value) }
 emit('change', !checked.value)
}
</script>
<template>
 <button type="button" role="radio" :aria-checked="checked" :disabled="disabled" :class="['shw-radio', `shw-radio--${type}`, { 'shw-radio--checked': checked, 'shw-radio--disabled': disabled }]" @click="select">
  <span v-if="type === 'default'" class="shw-radio__mark"><ShwIcon v-if="checked" name="check" /></span>
  <span class="shw-radio__body"><span><slot />{{ label }}</span><span v-if="description" class="shw-radio__description">{{ description }}</span></span>
  <ShwIcon v-if="checked && (type === 'cell' || type === 'card')" name="check" />
 </button>
</template>
<style>
.shw-radio { display: inline-flex; align-items: center; gap: var(--shw-space-sm); padding: 0; margin: 0; border: 0; background: transparent; color: var(--shw-text-primary); font: inherit; font-size: var(--shw-font-size-md); text-align: left; cursor: pointer; }
.shw-radio__body { flex: 1; min-width: 0; }
.shw-radio__description { display: block; color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); margin-top: var(--shw-space-xs); }
.shw-radio__mark { display: inline-flex; align-items: center; justify-content: center; flex: none; box-sizing: border-box; width: var(--shw-font-size-xl); height: var(--shw-font-size-xl); border: 1px solid var(--shw-radio-border-color, var(--shw-text-disabled)); border-radius: var(--shw-radius-round); }
.shw-radio--checked .shw-radio__mark { background: var(--shw-primary); border-color: var(--shw-primary); color: var(--shw-text-on-primary); }
.shw-radio--chip, .shw-radio--card { padding: var(--shw-space-sm) var(--shw-space-md); border: 1px solid var(--shw-border); border-radius: var(--shw-radius); background: var(--shw-surface); }
.shw-radio--chip { border-radius: var(--shw-radius-round); }
.shw-radio--cell { padding: var(--shw-space-md); border-bottom: 1px solid var(--shw-divider); background: var(--shw-surface); }
.shw-radio--checked { color: var(--shw-primary); }
.shw-radio--checked.shw-radio--chip, .shw-radio--checked.shw-radio--card { border-color: var(--shw-primary); background: var(--shw-primary-light); }
.shw-radio--disabled { opacity: 0.5; cursor: default; }

.shw-radio--button { box-sizing: border-box; min-width: 0; min-height: var(--shw-radio-button-height, calc(var(--shw-space) * 9)); justify-content: center; text-align: center; white-space: normal; overflow-wrap: anywhere; word-break: break-word; padding: var(--shw-radio-button-padding, var(--shw-space-xs) var(--shw-space-sm)); border: 1px solid var(--shw-radio-button-border-color, var(--shw-text-disabled)); border-radius: var(--shw-radio-button-radius, var(--shw-radio-button-shape-radius, var(--shw-radius-round))); background: var(--shw-surface); color: var(--shw-text-secondary); font-size: var(--shw-radio-button-font-size, calc(var(--shw-font-size-sm) + 1px)); }
.shw-radio--button.shw-radio--checked { border-color: var(--shw-primary); color: var(--shw-primary); background: var(--shw-primary-light); }
</style>
