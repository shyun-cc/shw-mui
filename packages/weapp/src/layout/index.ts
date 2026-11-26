Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    portalStyle: { type: String, value: '' },
    state: { type: String, value: 'ok' },
    statusBar: { type: Boolean, value: true },
    statusBarHeight: { type: null, value: null },
    navbar: { type: Boolean, value: true },
    title: { type: String, value: '' },
    showBack: { type: Boolean, value: true },
    backFallbackUrl: { type: String, value: '/pages/index/index' },
    autoBack: { type: Boolean, value: true },
    loadingText: { type: String, value: '' },
    emptyText: { type: String, value: '暂无数据' },
    errorText: { type: String, value: '加载失败' },
    forbiddenText: { type: String, value: '无访问权限' },
    retryText: { type: String, value: '重新加载' },
    fullHeight: { type: Boolean, value: true },
    lockViewport: { type: Boolean, value: false },
    navbarStyle: { type: String, value: '' },
    titleStyle: { type: String, value: '' },
    leftArrowShape: { type: String, value: 'round' },
    backIcon: { type: String, value: 'arrow-left' },
    navbarBorder: { type: Boolean, value: false },
    useFooterSlot: { type: Boolean, value: false },
    useLoadingSlot: { type: Boolean, value: false },
    useEmptySlot: { type: Boolean, value: false },
    useErrorSlot: { type: Boolean, value: false },
    useForbiddenSlot: { type: Boolean, value: false },
  },
  data: { hasHistory: false },
  lifetimes: {
    attached() {
      this.setData({ hasHistory: getCurrentPages().length > 1 })
    },
  },
  methods: {
    onBack() {
      if (!this.properties.showBack) return
      this.triggerEvent('back')
      if (!this.properties.autoBack) return
      if (getCurrentPages().length > 1) wx.navigateBack()
      else wx.reLaunch({ url: this.properties.backFallbackUrl })
    },
    onRetry() {
      this.triggerEvent('retry')
    },
  },
})
