import type { DialogAction, DialogBeforeClose } from '../core/index'
interface Private { beforeClose?: DialogBeforeClose; generation: number }
Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  properties: {
    show: { type: Boolean, value: false }, title: { type: String, value: '' }, message: { type: String, value: '' },
    confirmText: { type: String, value: '确定' }, cancelText: { type: String, value: '取消' }, confirmType: { type: String, value: 'primary' },
    showCancel: { type: Boolean, value: true }, confirmLoading: { type: Boolean, value: false }, confirmDisabled: { type: Boolean, value: false },
    closeOnClickOverlay: { type: Boolean, value: false }, scrollable: { type: Boolean, value: true },
    customFooter: { type: Boolean, value: false }, portalStyle: { type: String, value: '' },
  },
  data: { pending: false },
  observers: { show() { const self = this as unknown as Private; self.generation = (self.generation ?? 0) + 1; this.setData({ pending: false }) } },
  lifetimes: { detached() { const self = this as unknown as Private; self.generation = (self.generation ?? 0) + 1 } },
  methods: {
    setBeforeClose(handler?: DialogBeforeClose) { (this as unknown as Private).beforeClose = handler },
    async request(action: DialogAction) {
      if (!this.properties.show || this.data.pending || this.properties.confirmLoading || (action === 'confirm' && this.properties.confirmDisabled)) return
      const self = this as unknown as Private
      const generation = self.generation
      this.setData({ pending: true })
      try {
        if (self.beforeClose && await self.beforeClose(action, '') === false) return
        if (self.generation !== generation || !this.properties.show) return
        this.triggerEvent(action === 'confirm' ? 'confirm' : 'cancel')
        this.setData({ show: false })
        this.triggerEvent('close')
      } catch (error) { if (self.generation === generation) this.triggerEvent('closeError', { error }) }
      finally { if (self.generation === generation) this.setData({ pending: false }) }
    },
    confirm() { this.request('confirm') }, cancel() { this.request('cancel') },
    overlay() { if (this.properties.closeOnClickOverlay) this.request('overlay') },
  },
})
