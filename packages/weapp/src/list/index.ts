Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    refreshing: { type: Boolean, value: false },
    loading: { type: Boolean, value: false },
    finished: { type: Boolean, value: false },
    error: { type: Boolean, value: false },
    empty: { type: Boolean, value: false },
    refreshDisabled: { type: Boolean, value: false },
    offset: { type: Number, value: 50 },
    immediateCheck: { type: Boolean, value: true },
    pullingText: { type: String, value: '下拉刷新' },
    loosingText: { type: String, value: '释放刷新' },
    refreshingText: { type: String, value: '刷新中…' },
    loadingText: { type: String, value: '加载中…' },
    finishedText: { type: String, value: '没有更多了' },
    errorText: { type: String, value: '加载失败，点击重试' },
    emptyText: { type: String, value: '暂无数据' },
    useEmptySlot: { type: Boolean, value: false },
  },
  data: { pulled: false, threshold: 50, boxHeight: 0 },
  observers: {
    'loading, finished, refreshing, error'() { wx.nextTick(() => this.check()) },
    empty() { wx.nextTick(() => this.measure()) },
  },
  lifetimes: {
    ready() {
      this.createSelectorQuery().select('.shw-list__head').boundingClientRect((r) => {
        if (r && r.height) this.setData({ threshold: r.height })
      }).exec()
      this.measure()
      if (this.data.immediateCheck) this.check()
    },
  },
  methods: {
    /** 记录滚动区可视高度，作为轨道最小高度，保证空态与满高插槽可用（#305）。 */
    measure() {
      this.createSelectorQuery().select('.shw-list').boundingClientRect((r) => {
        if (r && r.height && r.height !== this.data.boxHeight) this.setData({ boxHeight: r.height })
      }).exec()
    },
    /** 距底部不足 offset（含内容不满一屏）时触发加载。 */
    check() {
      const d = this.data
      if (d.loading || d.finished || d.error || d.refreshing || d.empty) return
      this.createSelectorQuery().select('.shw-list').fields({ size: true, scrollOffset: true }, (r) => {
        if (!r) return
        const res = r as { scrollHeight: number; scrollTop: number; height: number }
        if (res.scrollHeight - res.scrollTop - res.height <= this.data.offset) this.load()
      }).exec()
    },
    load() {
      const d = this.data
      if (d.loading || d.finished || d.error || d.refreshing || d.empty) return
      this.setData({ loading: true })
      this.triggerEvent('load')
    },
    onLower() { this.load() },
    onPulling(e: WechatMiniprogram.CustomEvent<{ dy: number }>) {
      const pulled = e.detail.dy >= this.data.threshold
      if (pulled !== this.data.pulled) this.setData({ pulled })
    },
    onRefresh() {
      this.setData({ refreshing: true, pulled: false })
      this.triggerEvent('refresh')
    },
    onRestore() { if (this.data.pulled) this.setData({ pulled: false }) },
    retry() {
      this.setData({ error: false, loading: true })
      this.triggerEvent('load')
    },
  },
})
