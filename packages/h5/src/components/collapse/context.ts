import type { ComputedRef, InjectionKey } from 'vue'
import type { CollapseName } from '@shwkj/shw-mui-core'
export const COLLAPSE_KEY: InjectionKey<{ values: ComputedRef<CollapseName[]>; toggle: (name: CollapseName) => void }> = Symbol('shw-collapse')
