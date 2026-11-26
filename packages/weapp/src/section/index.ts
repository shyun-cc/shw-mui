Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    notice: String, useNoticeSlot: Boolean,
    title: { type: String, value: '' },
    full: { type: Boolean, value: false },
    card: { type: Boolean, value: true },
    useHeadSlot: { type: Boolean, value: false },
  },
})
