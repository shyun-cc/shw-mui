interface TabBarItem { name: string | number; text: string; icon?: string; activeIcon?: string; badge?: number | string; dot?: boolean }

function isImageSource(source: string) {
  return source.includes('/') || /^(?:data:|https?:)/i.test(source) || /\.(?:png|jpe?g|webp|gif|svg)(?:[?#].*)?$/i.test(source)
}

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    items: { type: Array, value: [] },
    value: { type: null, value: '' },
    fixed: { type: Boolean, value: true },
    border: { type: Boolean, value: true },
    zIndex: { type: Number, value: 100 },
    safeAreaInsetBottom: { type: Boolean, value: true },
  },
  data: { displayItems: [] as Array<TabBarItem & { displayIcon: string; imageIcon: boolean }> },
  observers: {
    'items, value'() { this.update() },
  },
  lifetimes: { attached() { this.update() } },
  methods: {
    update() {
      const items = this.properties.items as TabBarItem[]
      const value = this.properties.value
      this.setData({ displayItems: items.map((item) => {
        const displayIcon = item.name === value && item.activeIcon ? item.activeIcon : item.icon ?? ''
        return { ...item, displayIcon, imageIcon: isImageSource(displayIcon) }
      }) })
    },
    onTap(e: WechatMiniprogram.TouchEvent) {
      const name = (this.data.items as Array<{ name: string | number }>)[e.currentTarget.dataset.index as number].name
      if (name === this.data.value) return
      this.triggerEvent('change', name)
    },
  },
})
