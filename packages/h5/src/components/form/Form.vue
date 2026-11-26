<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { cloneModel, hasRequiredRule, validateForm, type FormError, type FormRules } from '@shwkj/shw-mui-core'
import { FORM_KEY } from './context'

const props = withDefaults(
  defineProps<{
    model?: Record<string, unknown>; rules?: FormRules
    labelPosition?: 'left' | 'top'; labelWidth?: number | string; colon?: boolean; requiredPosition?: 'before' | 'after' | ''
    validateFirst?: boolean; scrollToError?: boolean
  }>(),
  { model: () => ({}), rules: () => ({}), labelPosition: 'top', labelWidth: '', colon: false, requiredPosition: '', validateFirst: false, scrollToError: true },
)
const emit = defineEmits<{ submit: [values: Record<string, unknown>]; failed: [e: { errors: FormError[] }]; reset: [initial: Record<string, unknown>] }>()

const errors = ref<Record<string, string>>({})
const initial = cloneModel(props.model)
/** 注册顺序即 FormItem 出现顺序 */
const items: { prop: string; el: () => HTMLElement | undefined }[] = []

function order(): string[] {
  const names = items.map((i) => i.prop)
  return [...names, ...Object.keys(props.rules).filter((n) => !names.includes(n))]
}

async function validate(names?: string[]): Promise<FormError[]> {
  const target = names ?? order()
  const list = await validateForm(props.model, props.rules, target, props.validateFirst)
  const next = { ...errors.value }
  for (const n of target) delete next[n]
  for (const e of list) next[e.name] = e.message
  errors.value = next
  return list
}
async function submit() {
  const list = await validate()
  if (!list.length) { emit('submit', cloneModel(props.model)); return }
  emit('failed', { errors: list })
  if (props.scrollToError) items.find((i) => i.prop === list[0].name)?.el()?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}
function resetValidation(names?: string[]) {
  if (!names) { errors.value = {}; return }
  const next = { ...errors.value }
  for (const n of names) delete next[n]
  errors.value = next
}
function reset() {
  resetValidation()
  emit('reset', cloneModel(initial))
}

// 失败后实时：已有错误的字段在值变化时重新校验
watch(
  () => Object.keys(errors.value).map((n) => JSON.stringify(props.model[n])),
  (now, before) => {
    const changed = Object.keys(errors.value).filter((_, i) => now[i] !== before?.[i])
    if (changed.length) validate(changed)
  },
)

provide(FORM_KEY, {
  labelPosition: computed(() => props.labelPosition),
  labelWidth: computed(() => props.labelWidth),
  colon: computed(() => props.colon),
  requiredPosition: computed(() => props.requiredPosition),
  errors,
  isRequired: (prop) => hasRequiredRule(props.rules, prop),
  register(prop, el) {
    const item = { prop, el }
    items.push(item)
    return () => items.splice(items.indexOf(item), 1)
  },
})
defineExpose({ validate, submit, reset, resetValidation })
</script>

<template>
  <div class="shw-form"><slot /></div>
</template>

<style>
/* 整表卡片：内边距 12px 16px 18px、圆角 radius、阴影 shadow、无外边距；控件卡片带阴影，故不裁切 */
.shw-form {
  overflow: var(--shw-form-overflow, visible); margin: var(--shw-form-margin, 0); padding: var(--shw-form-padding, var(--shw-space-md) var(--shw-space-lg) calc(var(--shw-space) * 4.5));
  border-radius: var(--shw-form-radius, var(--shw-radius)); background: var(--shw-form-bg, var(--shw-surface)); box-shadow: var(--shw-form-shadow, var(--shw-shadow));
}
</style>
