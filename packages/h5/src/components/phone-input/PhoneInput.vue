<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { normalizePhone } from '@shwkj/shw-mui-core'
import ShwInput from '../input/Input.vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: 'number' | 'tel'
    placeholder?: string
    inputAlign?: 'left' | 'center' | 'right'
    disabled?: boolean
    readonly?: boolean
    size?: 'normal' | 'large'
    leftIcon?: string
    rightIcon?: string
    clearable?: boolean
    clearIcon?: string
    clearTrigger?: 'focus' | 'always'
    showPassword?: boolean
    rows?: number
    autosize?: boolean
    error?: boolean
    errorMessage?: string
    errorMessageAlign?: 'left' | 'center' | 'right'
  }>(),
  {
    modelValue: '', type: 'number', placeholder: '', inputAlign: 'left', disabled: false, readonly: false,
    size: 'normal', leftIcon: '', rightIcon: '', clearable: false, clearIcon: 'clear', clearTrigger: 'focus', showPassword: false,
    rows: 3, autosize: true, error: false, errorMessage: '', errorMessageAlign: 'left',
  },
)
const emit = defineEmits<{
  'update:modelValue': [v: string]
  input: [v: string]
  focus: [e: FocusEvent]
  blur: [e: FocusEvent]
  confirm: [v: string]
  clear: []
  clickInput: [e: MouseEvent]
  clickLeftIcon: [e: MouseEvent]
  clickRightIcon: [e: MouseEvent]
}>()

const input = ref<InstanceType<typeof ShwInput>>()
const attrs = useAttrs()
const forwarded = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) =>
  !['maxlength', 'maxLength', 'showWordLimit', 'show-word-limit', 'formatter'].includes(key))))
const text = computed(() => normalizePhone(props.modelValue))
defineExpose({ focus: () => input.value?.focus(), blur: () => input.value?.blur() })
</script>

<template>
  <ShwInput ref="input" v-bind="{ ...forwarded, ...props }" :model-value="text"
    :maxlength="-1" :show-word-limit="false" :formatter="normalizePhone"
    @update:model-value="emit('update:modelValue', $event)" @input="emit('input', $event)"
    @focus="emit('focus', $event)" @blur="emit('blur', $event)" @confirm="emit('confirm', $event)"
    @clear="emit('clear')" @click-input="emit('clickInput', $event)"
    @click-left-icon="emit('clickLeftIcon', $event)" @click-right-icon="emit('clickRightIcon', $event)">
    <template v-if="$slots['left-icon']" #left-icon><slot name="left-icon" /></template>
    <template v-if="$slots['right-icon']" #right-icon><slot name="right-icon" /></template>
  </ShwInput>
</template>
