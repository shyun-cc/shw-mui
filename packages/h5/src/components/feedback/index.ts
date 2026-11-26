import { createApp, h, reactive } from 'vue'
import {
  FeedbackController,
  type ActionSheetOptions, type ActionSheetResult, type DialogState, type ModalOptions, type ModalResult, type ToastOptions, type ToastState,
} from '@shwkj/shw-mui-core'
import FeedbackHost from './FeedbackHost.vue'

let controller: FeedbackController | null = null

/** 首次调用时向 document.body 挂载单例宿主。 */
function ctl(): FeedbackController {
  if (controller) return controller
  const state = reactive<{ toast: ToastState | null; dialog: DialogState | null }>({ toast: null, dialog: null })
  controller = new FeedbackController({
    setToast: (t) => (state.toast = t),
    setDialog: (d) => (state.dialog = d),
  })
  const el = document.createElement('div')
  el.className = 'shw-feedback-root'
  document.body.appendChild(el)
  createApp({ render: () => h(FeedbackHost, { toast: state.toast, dialog: state.dialog, onInput: (content: string) => controller!.updateModalContent(content), onAnswer: (v: boolean | number, content?: string) => controller!.answer(v, content) }) }).mount(el)
  return controller
}

export const showToast = (o: ToastOptions): void => ctl().showToast(o)
export const hideToast = (): void => ctl().hideToast()
export const showLoading = (o?: { title?: string; mask?: boolean }): void => ctl().showLoading(o)
export const hideLoading = (): void => ctl().hideLoading()
export const showModal = (o: ModalOptions): Promise<ModalResult> => ctl().showModal(o)
export const showDialog = showModal
export const showActionSheet = (o: ActionSheetOptions): Promise<ActionSheetResult> => ctl().showActionSheet(o)
/** 页面切换时关闭所有反馈；尚未创建宿主时无需挂载。 */
export const dismissAll = (): void => controller?.dismissAll()
export type { ToastOptions, ModalOptions, ModalConfirmType, ModalResult, ActionSheetItem, ActionSheetOptions, ActionSheetResult } from '@shwkj/shw-mui-core'
