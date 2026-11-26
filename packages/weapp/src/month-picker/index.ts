import { clampMonth, formatMonth, monthBounds, monthColumns, monthValues, parseMonth, selectedMonth, type PickerOption, type PickerResult } from '../core/index'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    value: { type: String, value: '' },
    minDate: { type: String, value: '' },
    maxDate: { type: String, value: '' },
    title: { type: String, value: '选择年月' },
    label: { type: String, value: '' },
    labelInline: { type: Boolean, value: false },
    placeholder: { type: String, value: '请选择年月' },
    clearable: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    arrowIcon: { type: String, value: 'arrow-right' },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
  },
  data: { show: false, draftKey: null as number | null, draftValues: [] as number[], columns: [] as PickerOption[], display: '' },
  observers: {
    value() { this.refreshDisplay() },
    'minDate, maxDate'() {
      if (this.data.show) this.refreshDraft()
    },
  },
  lifetimes: {
    attached() { this.refreshDisplay() },
  },
  methods: {
    /** 年列显示 `2021`，月列补零显示 `01`，不带「年/月」后缀 */
    formatColumns(columns: PickerOption[]): PickerOption[] {
      return columns.map((y) => ({ ...y, text: String(y.value), children: (y.children ?? []).map((m) => ({ ...m, text: String(m.value).padStart(2, '0') })) }))
    },
    refreshDisplay() {
      const month = parseMonth(this.properties.value)
      this.setData({ display: month === null ? '' : formatMonth(month) })
    },
    refreshDraft() {
      const bounds = monthBounds(this.properties.minDate, this.properties.maxDate)
      const draftKey = clampMonth(this.data.draftKey, bounds)
      this.setData({ draftKey, draftValues: monthValues(draftKey), columns: this.formatColumns(monthColumns(bounds)) })
    },
    open() {
      if (this.properties.disabled) return
      const bounds = monthBounds(this.properties.minDate, this.properties.maxDate)
      const draftKey = clampMonth(parseMonth(this.properties.value), bounds)
      this.setData({ show: true, draftKey, draftValues: monthValues(draftKey), columns: this.formatColumns(monthColumns(bounds)) })
    },
    onPickerChange(e: WechatMiniprogram.CustomEvent<PickerResult>) {
      const bounds = monthBounds(this.properties.minDate, this.properties.maxDate)
      const draftKey = selectedMonth(e.detail.selectedValues, bounds)
      this.setData({ draftKey, draftValues: monthValues(draftKey) })
    },
    onClose() { this.setData({ show: false, draftKey: null, draftValues: [] }) },
    confirm() {
      if (this.data.draftKey === null || this.properties.disabled) return
      const value = formatMonth(this.data.draftKey)
      this.setData({ show: false, value })
      this.triggerEvent('change', value)
    },
    clear() {
      if (this.properties.disabled) return
      this.setData({ value: '' })
      this.triggerEvent('change', '')
    },
  },
})
