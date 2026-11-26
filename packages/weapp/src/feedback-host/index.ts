import { FeedbackController } from '../core/index'
import { registerHost, unregisterHost } from '../feedback/registry'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  properties: { portalStyle: { type: String, value: '' } },
  data: { input: '', pending: false, error: '', toast: null as unknown, dialog: null as unknown, modal: null as unknown, sheet: null as unknown },
  lifetimes: {
    attached() {
      const self = this as unknown as { ctl: FeedbackController; pageId: string }
      self.ctl = new FeedbackController({
        setToast: (toast) => this.setData({ toast }),
        setDialog: (d) => {
          const options = d?.kind === 'modal' ? d.options : null
          this.setData({
            modal: options, sheet: d?.kind === 'sheet' ? d.options : null,
            pending: d?.kind === 'modal' && !!d.pending, error: d?.kind === 'modal' ? d.error ?? '' : '',
            ...(!this.data.modal && options ? { input: options.editable ? options.content : '' } : {}),
          })
        },
      })
      self.pageId = (this as unknown as { getPageId(): string }).getPageId()
      registerHost(self.pageId, self.ctl)
    },
    detached() {
      const self = this as unknown as { ctl: FeedbackController; pageId: string }
      unregisterHost(self.pageId, self.ctl)
      self.ctl.destroy()
    },
  },
  methods: {
    answer(e: WechatMiniprogram.TouchEvent) {
      const v = e.currentTarget.dataset.value
      ;(this as unknown as { ctl: FeedbackController }).ctl.answer(v === 'true' ? true : v === 'false' ? false : Number(v), this.data.input)
    },
    onSheetOverlay() {
      ;(this as unknown as { ctl: FeedbackController }).ctl.answer(-1)
    },
    onInput(e: { detail: string }) { this.setData({ input: e.detail }); (this as unknown as { ctl: FeedbackController }).ctl.updateModalContent(e.detail) },
    noop() {},
  },
})
