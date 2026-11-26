/** 函数式提示的队列与计数逻辑（两端共用；渲染由各端 FeedbackRenderer 实现）。 */
export interface ToastOptions { title: string; icon?: 'success' | 'error' | 'loading' | 'none'; duration?: number; mask?: boolean }
export type ModalConfirmType = 'primary' | 'success' | 'warning' | 'danger'
export type DialogAction = 'confirm' | 'cancel' | 'overlay'
export type DialogBeforeClose = (action: DialogAction, content: string) => boolean | void | Promise<boolean | void>
export interface ModalOptions { editable?: boolean; placeholderText?: string; maxlength?: number; beforeClose?: DialogBeforeClose; title?: string; content?: string; showCancel?: boolean; cancelText?: string; confirmText?: string; confirmType?: ModalConfirmType }
export interface ModalResult { confirm: boolean; cancel: boolean; content: string }
export type ModalViewOptions = Required<Omit<ModalOptions, 'beforeClose'>>
export interface ActionSheetItem { name: string; icon?: string; subname?: string; type?: 'danger'; disabled?: boolean }
export interface ActionSheetOptions { itemList: Array<string | ActionSheetItem>; activeIndex?: number; alertText?: string; cancelText?: string; cancelButton?: boolean }
export type ActionSheetViewOptions = Required<Omit<ActionSheetOptions, 'itemList'>> & { itemList: ActionSheetItem[] }
export interface ActionSheetResult { tapIndex: number }

export interface ToastState { title: string; icon: 'success' | 'error' | 'loading' | 'none'; mask: boolean }
export type DialogState =
  | { kind: 'modal'; options: ModalViewOptions; pending?: boolean; error?: string }
  | { kind: 'sheet'; options: ActionSheetViewOptions }

export interface FeedbackRenderer {
  setToast(state: ToastState | null): void
  setDialog(state: DialogState | null): void
}

interface Task { beforeClose?: DialogBeforeClose; content?: string; pending?: boolean; state: DialogState; resolve: (v: unknown) => void; reject: (e: Error) => void }

const CANCEL_SHEET = () => new Error('showActionSheet:fail cancel')

export class FeedbackController {
  private timer: ReturnType<typeof setTimeout> | undefined
  private loadingCount = 0
  private queue: Task[] = []
  private current: Task | null = null

  constructor(private renderer: FeedbackRenderer) {}

  showToast(o: ToastOptions) {
    clearTimeout(this.timer)
    const icon = o.icon ?? 'none'
    this.renderer.setToast({ title: o.title ?? '', icon, mask: !!o.mask })
    const duration = o.duration ?? 1500
    if (icon !== 'loading' && duration > 0) this.timer = setTimeout(() => this.hideToast(), duration)
  }

  hideToast() {
    clearTimeout(this.timer)
    this.loadingCount = 0
    this.renderer.setToast(null)
  }

  showLoading(o: { title?: string; mask?: boolean } = {}) {
    this.loadingCount++
    clearTimeout(this.timer)
    this.renderer.setToast({ title: o.title ?? '', icon: 'loading', mask: !!o.mask })
  }

  hideLoading() {
    if (this.loadingCount > 0) this.loadingCount--
    if (this.loadingCount === 0) {
      clearTimeout(this.timer)
      this.renderer.setToast(null)
    }
  }

  showModal(o: ModalOptions = {}): Promise<ModalResult> {
    const options: ModalViewOptions = {
      editable: o.editable ?? false, placeholderText: o.placeholderText ?? '', maxlength: o.maxlength ?? -1,
      title: o.title ?? '', content: o.content ?? '', showCancel: o.showCancel ?? true,
      cancelText: o.cancelText ?? '取消', confirmText: o.confirmText ?? '确定', confirmType: o.confirmType ?? 'primary',
    }
    return this.enqueue({ kind: 'modal', options }, o.beforeClose) as Promise<ModalResult>
  }

  showActionSheet(o: ActionSheetOptions): Promise<ActionSheetResult> {
    if (!o?.itemList?.length) return Promise.reject(new Error('showActionSheet:fail itemList is empty'))
    const options: ActionSheetViewOptions = { itemList: o.itemList.map(item => typeof item === 'string' ? { name: item } : { ...item }), activeIndex: o.activeIndex ?? -1, alertText: o.alertText ?? '', cancelText: o.cancelText ?? '取消', cancelButton: o.cancelButton ?? false }
    return this.enqueue({ kind: 'sheet', options }) as Promise<ActionSheetResult>
  }

  updateModalContent(content: string) {
    if (this.current?.state.kind === 'modal' && !this.current.pending) this.current.content = content
  }

  /** 宿主回传用户操作：modal 为 true/false（确定/取消）；sheet 为下标或 -1（取消）。 */
  async answer(value: boolean | number, content?: string) {
    const task = this.current
    if (!task || task.pending) return
    if (task.state.kind === 'sheet' && typeof value === 'number' && value >= 0 && (!Number.isInteger(value) || !task.state.options.itemList[value] || task.state.options.itemList[value].disabled)) return
    if (task.state.kind === 'modal') {
      task.content = content ?? task.content ?? task.state.options.content
      if (task.beforeClose) {
        task.pending = true
        this.renderer.setDialog({ ...task.state, pending: true })
        try {
          const allow = await task.beforeClose(value === true ? 'confirm' : 'cancel', task.content)
          if (this.current !== task) return
          if (allow === false) { this.renderer.setDialog({ ...task.state, pending: false }); return }
        } catch (error) {
          if (this.current === task) this.renderer.setDialog({ ...task.state, pending: false, error: error instanceof Error ? error.message : String(error) })
          return
        } finally { task.pending = false }
      }
    }
    if (this.current !== task) return
    this.current = null
    this.renderer.setDialog(null)
    if (task.state.kind === 'modal') task.resolve({ confirm: value === true, cancel: value !== true, content: task.content ?? '' })
    else if (typeof value === 'number' && value >= 0) task.resolve({ tapIndex: value })
    else task.reject(CANCEL_SHEET())
    this.next()
  }

  /** 宿主销毁（页面卸载）：结束所有进行中与排队的任务。 */
  destroy() {
    clearTimeout(this.timer)
    this.cancelDialogs(false)
  }

  /** 主动结束全部反馈；控制器保留，可继续接收后续调用。 */
  dismissAll() {
    this.hideToast()
    this.cancelDialogs(true)
  }

  private cancelDialogs(clearView: boolean) {
    const tasks = [this.current, ...this.queue].filter(Boolean) as Task[]
    this.current = null
    this.queue = []
    if (clearView) this.renderer.setDialog(null)
    for (const t of tasks) {
      if (t.state.kind === 'modal') t.resolve({ confirm: false, cancel: true, content: t.content ?? (t.state.kind === 'modal' ? t.state.options.content : '') })
      else t.reject(CANCEL_SHEET())
    }
  }

  private enqueue(state: DialogState, beforeClose?: DialogBeforeClose) {
    return new Promise((resolve, reject) => {
      this.queue.push({ state, resolve, reject, beforeClose })
      if (!this.current) this.next()
    })
  }

  private next() {
    const task = this.queue.shift()
    if (!task) return
    this.current = task
    this.renderer.setDialog(task.state)
  }
}
