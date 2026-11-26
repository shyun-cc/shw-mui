Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: { height: { type: null, value: null }, customStyle: { type: String, value: '' } },
  data: { h: 0 },
  observers: {
    height(v: number | null) {
      this.setData({ h: typeof v === 'number' ? v : wx.getWindowInfo().statusBarHeight })
    },
  },
  lifetimes: {
    attached() {
      const v = this.properties.height
      this.setData({ h: typeof v === 'number' ? v : wx.getWindowInfo().statusBarHeight })
    },
  },
})
