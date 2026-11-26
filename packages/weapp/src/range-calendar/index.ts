import { showToast } from '../feedback/api'
import { rangeHasDisabledDate, defaultRangePresets, selectRange, type DateRange, type DateRangePreset } from '../core/index'

interface Priv { detached?: boolean; customPresets: DateRangePreset[] | null }

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    show: Boolean, trigger: { type: String, value: 'default' },
    value: { type: Object, value: { start: '', end: '' } },
    title: { type: String, value: '选择日期' },
    label: { type: String, value: '' },
    labelInline: { type: Boolean, value: false },
    startPlaceholder: { type: String, value: '开始日期' },
    endPlaceholder: { type: String, value: '结束日期' },
    separator: { type: String, value: '—' },
    showPresets: { type: Boolean, value: true },
    dayInfo: { type: Object, value: {} }, rangeStartText: String, rangeEndText: String,
    minDate: { type: String, value: '' },
    maxDate: { type: String, value: '' },
    clearable: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    arrowIcon: { type: String, value: 'arrow-right' },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
  },
  data: { temp: { start: '', end: '' } as DateRange, presetLabels: [] as string[] },
  observers: { show(value: boolean) { if (value) this.prepareOpen() } },
  lifetimes: {
    detached() { (this as unknown as Priv).detached = true },
    created() { (this as unknown as Priv).customPresets = null },
    attached() { this.setData({ presetLabels: this.presets().map((p) => p.label) }); if (this.properties.show) this.prepareOpen() },
  },
  methods: {
    presets(): DateRangePreset[] { return (this as unknown as Priv).customPresets ?? defaultRangePresets() },
    /** 自定义预设含函数，properties 无法传递，通过此方法注入（见规格端差异） */
    setPresets(list: DateRangePreset[]) {
      ;(this as unknown as Priv).customPresets = list.length ? list : null
      this.setData({ presetLabels: this.presets().map((p) => p.label) })
    },
    panel() { return this.selectComponent('#panel') as unknown as { reset(f: string): void; isDateDisabled(date: string): boolean } | null },
    prepareOpen() {
      const value = (this.properties.value ?? { start: '', end: '' }) as DateRange
      this.setData({ temp: { start: value.start || '', end: value.end || '' } })
      wx.nextTick(() => { if (!(this as unknown as Priv).detached && this.properties.show) this.panel()?.reset(value.start || '') })
    },
    open() { if (!this.properties.disabled) this.setData({ show: true }) },
    close() { this.onClose() },
    onPreset(e: WechatMiniprogram.TouchEvent) {
      const temp = this.presets()[e.currentTarget.dataset.index as number].getValue()
      // 面板停在当前显示月份，不跳到预设起始月
      this.setData({ temp })
    },
    onSelect(e: WechatMiniprogram.CustomEvent) { this.setData({ temp: selectRange(this.data.temp, e.detail as unknown as string) }) },
    onClose() { this.setData({ show: false }) },
    confirm() {
      const { temp } = this.data
      if (!temp.start || !temp.end || this.data.disabled) return
      const panel = this.panel()
      if (rangeHasDisabledDate(temp, date => !panel || panel.isDateDisabled(date))) { showToast({ title: '所选区间包含不可用日期' }); return }
      this.setData({ show: false, value: { ...temp } })
      this.triggerEvent('change', { ...temp })
    },
    clear() {
      if (this.data.disabled) return
      this.setData({ value: { start: '', end: '' } })
      this.triggerEvent('change', { start: '', end: '' })
    },
  },
})
