import { groupMoreMenuItems, type MoreMenuItem, type MoreMenuGroup } from '../core/more-menu'

interface Private { handled?: boolean; detached?: boolean; revision?: number; reopenRequested?: boolean }

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  properties: {
    items: { type: Array, value: [] },
    show: { type: Boolean, value: false },
    showTrigger: { type: Boolean, value: true },
    triggerText: { type: String, value: '更多' },
    triggerIcon: { type: String, value: 'list' },
    disabled: { type: Boolean, value: false },
    title: { type: String, value: '更多操作' },
    cancelText: { type: String, value: '取消' },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
    customStyle: { type: String, value: '' },
  },
  data: { groups: [] as MoreMenuGroup[], triggerDisabled: true, closing: false, visible: false, resolvedTriggerIcon: 'list' },
  observers: {
    'items.**, disabled, triggerIcon'() { this.update() },
    show(show: boolean) {
      const self = this as unknown as Private
      self.reopenRequested = show && this.data.closing
      if (self.reopenRequested) return
      self.handled = !show
      if (!show && this.data.visible) this.setData({ visible: false, closing: true })
      else if (show) this.setData({ visible: true })
      this.update()
    },
  },
  lifetimes: {
    attached() { this.update() },
    detached() { const self = this as unknown as Private; self.detached = true; self.handled = true },
  },
  methods: {
    update() {
      const groups = groupMoreMenuItems(this.properties.items as MoreMenuItem[]).map(group => ({ ...group, index: group.entries[0]!.index }))
      const triggerDisabled = this.properties.disabled || !groups.length
      this.setData({ groups, triggerDisabled, resolvedTriggerIcon: this.properties.triggerIcon.trim() || 'list' })
      const self = this as unknown as Private
      const revision = self.revision = (self.revision || 0) + 1
      // 属性观察期间延后回写 model，避免父级 setData 递归。
      if (this.properties.show && triggerDisabled) wx.nextTick(() => {
        if (self.detached || revision !== self.revision || !this.properties.show || !this.data.triggerDisabled) return
        self.handled = true
        this.setData({ show: false })
      })
    },
    open() {
      if (this.data.triggerDisabled || this.data.closing || this.properties.show) return
      const self = this as unknown as Private
      self.handled = false
      this.setData({ show: true })
    },
    close(): boolean {
      const self = this as unknown as Private
      if (self.detached || self.handled || this.data.closing || !this.properties.show || this.data.triggerDisabled) return false
      self.handled = true
      this.setData({ show: false })
      return true
    },
    select(event: WechatMiniprogram.CustomEvent) {
      const index = Number(event.currentTarget.dataset.index)
      // 使用点击时的数据与原始下标，避免动态更新后回传旧菜单快照。
      const entry = groupMoreMenuItems(this.properties.items as MoreMenuItem[])
        .flatMap(group => group.entries).find(candidate => candidate.index === index)
      if (!entry || entry.item.disabled || !this.close()) return
      this.triggerEvent('select', { index: entry.index, item: entry.item })
    },
    closed() {
      const self = this as unknown as Private
      this.setData({ closing: false })
      if (self.reopenRequested && this.properties.show && !this.data.triggerDisabled) {
        self.handled = false
        this.setData({ visible: true })
      }
      self.reopenRequested = false
    },
    cancel() { if (this.close()) this.triggerEvent('cancel', { reason: 'button' }) },
    overlay() { if (this.close()) this.triggerEvent('cancel', { reason: 'overlay' }) },
  },
})
