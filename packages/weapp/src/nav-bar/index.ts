Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    title: { type: String, value: '' },
    leftText: { type: String, value: '' },
    rightText: { type: String, value: '' },
    leftArrow: { type: Boolean, value: false },
    leftArrowIcon: { type: String, value: 'back' },
    leftArrowShape: { type: String, value: 'round' },
    border: { type: Boolean, value: true },
    fixed: { type: Boolean, value: false },
    zIndex: { type: Number, value: 1 },
    capsule: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
    titleStyle: { type: String, value: '' },
  },
  data: { capsuleWidth: 0 },
  lifetimes: {
    attached() {
      // 右侧避让胶囊按钮：窗口宽 - 胶囊左边界；获取失败时用兜底宽度（见 layout 规格）
      try {
        const rect = wx.getMenuButtonBoundingClientRect()
        const { windowWidth } = wx.getWindowInfo()
        if (rect && rect.left) this.setData({ capsuleWidth: windowWidth - rect.left })
      } catch {
        this.setData({ capsuleWidth: 0 })
      }
    },
  },
  methods: {
    onLeft() { this.triggerEvent('clickLeft') },
    onRight() { this.triggerEvent('clickRight') },
  },
})
