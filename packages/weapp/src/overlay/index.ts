import { nextState } from '../common/transition'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    show: { type: Boolean, value: false },
    zIndex: { type: null, value: 100 },
    duration: { type: null, value: 0.3 },
    lockScroll: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
  },
  data: { inited: false, display: false, phase: '' },
  observers: {
    show(show: boolean) {
      const self = this as unknown as { cancel?: () => void }
      self.cancel?.()
      // 延到下一帧，避免在父级 setData 过程中同步 setData（#30）
      wx.nextTick(() => {
        self.cancel?.()
        self.cancel = nextState(show, Number(this.properties.duration) * 1000, (s) => this.setData(s), () => undefined)
      })
    },
  },
  methods: {
    onTap() { this.triggerEvent('click') },
    noop() {},
  },
})
