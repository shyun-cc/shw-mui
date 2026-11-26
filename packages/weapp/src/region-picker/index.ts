import { regionColumns, regionPickerColumns, findRegionPath, resolveRegionPath, regionSelection, type RegionInput, type RegionOption, type PickerOption, type PickerResult } from '../core/index'

interface RegionState {
  regionTree?: RegionOption[]
  injectedRegions?: boolean
  regionsDetached?: boolean
}

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    value: { type: String, value: '' },
    regions: { type: Array, value: [] as RegionInput[] },
    title: { type: String, value: '选择地址' },
    label: { type: String, value: '' },
    labelInline: { type: Boolean, value: false },
    placeholder: { type: String, value: '请选择地址' },
    clearable: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    loading: { type: Boolean, value: false },
    emptyText: { type: String, value: '暂无地址数据' },
    arrowIcon: { type: String, value: 'arrow-right' },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
  },
  data: { show: false, draftValues: [] as string[], columns: [] as PickerOption[][], display: '' },
  observers: {
    value() { this.refresh() },
    regions(regions: RegionInput[]) {
      const self = this as unknown as RegionState
      if (self.injectedRegions || self.regionsDetached) return
      self.regionTree = regionColumns(regions)
      this.refresh()
    },
    disabled(disabled: boolean) { if (disabled) this.onClose() },
  },
  lifetimes: {
    attached() {
      const self = this as unknown as RegionState
      self.regionsDetached = false
      if (!self.injectedRegions) self.regionTree = regionColumns(this.properties.regions)
      this.refresh()
    },
    detached() {
      const self = this as unknown as RegionState
      self.regionsDetached = true
      self.regionTree = undefined
      self.injectedRegions = false
    },
  },
  methods: {
    /** 完整字典仅驻留 JS；null 恢复属性通道，[] 清空注入字典。 */
    setRegions(regions: readonly RegionInput[] | null) {
      const self = this as unknown as RegionState
      if (self.regionsDetached) return
      if (regions !== null && !Array.isArray(regions)) throw new TypeError('setRegions expects an array or null')
      const tree = regionColumns(regions === null ? this.properties.regions : regions)
      self.injectedRegions = regions !== null
      self.regionTree = tree
      this.refresh()
    },
    getTree(): RegionOption[] {
      return (this as unknown as RegionState).regionTree ?? []
    },
    setDraft(values: (string | number)[]) {
      const tree = this.getTree()
      const draftValues = regionSelection(resolveRegionPath(tree, values)).values
      this.setData({ draftValues, columns: regionPickerColumns(tree, draftValues) })
    },
    refresh() {
      if ((this as unknown as RegionState).regionsDetached) return
      const selected = regionSelection(findRegionPath(this.getTree(), this.properties.value))
      this.setData({ display: selected.labels.join(' / ') || this.properties.value })
      this.setDraft(selected.values)
    },
    open() {
      if (this.properties.disabled) return
      const selected = findRegionPath(this.getTree(), this.properties.value)
      this.setDraft(selected.map((node) => node.value))
      this.setData({ show: true })
    },
    onPickerChange(e: WechatMiniprogram.CustomEvent<PickerResult & { columnIndex: number }>) {
      if (this.properties.disabled || this.properties.loading) return
      this.setDraft(e.detail.selectedValues.slice(0, e.detail.columnIndex + 1))
    },
    onClose() {
      if (!this.data.show) return
      this.setData({ show: false, draftValues: [] })
      this.triggerEvent('cancel')
    },
    confirm() {
      if (!this.data.show || this.properties.disabled || this.properties.loading) return
      const result = regionSelection(resolveRegionPath(this.getTree(), this.data.draftValues))
      if (!result.value) return
      this.setData({ show: false, draftValues: [] })
      this.triggerEvent('change', result)
    },
    clear() {
      if (this.properties.disabled || this.properties.loading) return
      this.triggerEvent('change', regionSelection([]))
    },
  },
})
