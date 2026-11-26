import type { ComputedRef, InjectionKey } from 'vue'
export type RadioValue = string | number
export type RadioType = 'default' | 'chip' | 'cell' | 'card' | 'button'
export interface RadioContext {
 value: ComputedRef<RadioValue | null>; disabled: ComputedRef<boolean>; type: ComputedRef<RadioType>
 select: (name: RadioValue) => boolean
}
export const RADIO_GROUP_KEY: InjectionKey<RadioContext> = Symbol('shw-radio-group')
