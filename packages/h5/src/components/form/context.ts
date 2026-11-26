import type { ComputedRef, InjectionKey, Ref } from 'vue'

export interface FormContext {
  labelPosition: ComputedRef<'left' | 'top'>
  labelWidth: ComputedRef<number | string>
  colon: ComputedRef<boolean>
  requiredPosition: ComputedRef<'before' | 'after' | ''>
  errors: Ref<Record<string, string>>
  isRequired: (prop: string) => boolean
  register: (prop: string, el: () => HTMLElement | undefined) => () => void
}

export const FORM_KEY: InjectionKey<FormContext> = Symbol('shw-form')
