interface TabItem { title: string; name?: string | number; disabled?: boolean; badge?: string | number }
interface TabsPrivate { alive?: boolean; revision?: number }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' }, externalClasses: ['custom-class'],
 properties: { items: { type: Array, value: [] }, value: { type: null, value: 0 }, type: { type: String, value: 'line' }, sticky: Boolean, scrollable: Boolean, indicatorWidth: { type: null, value: 'item' }, indicatorGap: { type: Number, value: -1 }, customStyle: String },
 data: { displayItems: [] as Array<TabItem & { selected: boolean; hasBadge: boolean }>, activeIndex: -1, indicatorStyle: '', intoView: '' },
 observers: { 'items, value, type, scrollable, indicatorWidth, indicatorGap'() { this.update() } },
 lifetimes: { attached() { (this as unknown as TabsPrivate).alive = true; this.update() }, ready() { this.measure() }, detached() { (this as unknown as TabsPrivate).alive = false } },
 pageLifetimes: { resize() { this.measure() }, show() { this.measure() } },
 methods: {
  update() {
    const items = this.properties.items as TabItem[]
    const activeIndex = items.findIndex((item, i) => (item.name ?? i) === this.properties.value)
    this.setData({ displayItems: items.map((item, i) => ({ ...item, selected: i === activeIndex, hasBadge: item.badge !== undefined })), activeIndex, intoView: activeIndex < 0 ? '' : 'shw-tab-' + activeIndex }, () => this.measure())
  },
  measure() {
    const self = this as unknown as TabsPrivate
    if (!self.alive) return
    const revision = self.revision = (self.revision ?? 0) + 1
    this.createSelectorQuery().select('.shw-tabs__track').boundingClientRect().selectAll('.shw-tabs__item').boundingClientRect().selectAll('.shw-tabs__label').boundingClientRect().exec((results) => {
      if (!self.alive || revision !== self.revision) return
      const track = results[0] as WechatMiniprogram.BoundingClientRectResult | null
      const items = results[1] as WechatMiniprogram.BoundingClientRectResult[]
      const item = items?.[this.data.activeIndex]
      const label = (results[2] as WechatMiniprogram.BoundingClientRectResult[])?.[this.data.activeIndex]
      if (!track || !item) { this.setData({ indicatorStyle: 'width:0' }); return }
      let width = item.width, left = item.left - track.left, vertical = ''
      if (this.properties.type === 'line' && label) {
        const requested = this.properties.indicatorWidth === 'text' ? label.width : this.properties.indicatorWidth
        if (typeof requested === 'number' && Number.isFinite(requested) && requested >= 0) {
          width = Math.min(requested, item.width)
          left = Math.max(item.left - track.left, Math.min(label.left - track.left + (label.width - width) / 2, item.right - track.left - width))
        }
        const gap = this.properties.indicatorGap
        if (Number.isFinite(gap) && gap >= 0) vertical = ';top:' + (label.bottom - track.top + gap) + 'px;bottom:auto'
      }
      this.setData({ indicatorStyle: 'width:' + width + 'px;transform:translateX(' + left + 'px)' + vertical })
    })
  },
  select(e: WechatMiniprogram.TouchEvent) {
    const index = Number(e.currentTarget.dataset.index), item = (this.properties.items as TabItem[])[index]
    if (!item || item.disabled || index === this.data.activeIndex) return
    const value = item.name ?? index
    this.setData({ value }); this.triggerEvent('change', value)
  },
 },
})
