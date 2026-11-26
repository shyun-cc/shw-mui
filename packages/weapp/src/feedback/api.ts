import type { ActionSheetOptions, ActionSheetResult, ModalOptions, ModalResult, ToastOptions } from '../core/index'
import { currentHost } from './registry'

function safe<T>(fn: () => T): T | undefined {
  try {
    return fn()
  } catch (e) {
    console.error(e)
    return undefined
  }
}

export const showToast = (o: ToastOptions): void => void safe(() => currentHost().showToast(o))
export const hideToast = (): void => void safe(() => currentHost().hideToast())
export const showLoading = (o?: { title?: string; mask?: boolean }): void => void safe(() => currentHost().showLoading(o))
export const hideLoading = (): void => void safe(() => currentHost().hideLoading())
export function showModal(o: ModalOptions): Promise<ModalResult> {
  try {
    return currentHost().showModal(o)
  } catch (e) {
    return Promise.reject(e)
  }
}
export const showDialog = showModal
export function showActionSheet(o: ActionSheetOptions): Promise<ActionSheetResult> {
  try {
    return currentHost().showActionSheet(o)
  } catch (e) {
    return Promise.reject(e)
  }
}
