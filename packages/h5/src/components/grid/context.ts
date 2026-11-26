import type { ComputedRef, InjectionKey } from 'vue'
export interface GridContext { border: boolean; square: boolean; clickable: boolean }
export const GRID_KEY: InjectionKey<ComputedRef<GridContext>> = Symbol('shw-grid')
