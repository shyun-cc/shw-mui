import { clampTime, formatTime, timeBounds, timeColumns, timeValues, parseTime, selectedTime, type PickerOption, type PickerResult } from '../core/index'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    value: { type: String, value: '' },
    minTime: { type: String, value: '' },
    maxTime: { type: String, value: '' },
    minuteStep: { type: Number, value: 1 },
    title: { type: String, value: '选择时间' },
    label: { type: String, value: '' },
    labelInline: { type: Boolean, value: false },
    placeholder: { type: String, value: '请选择时间' },
    clearable: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    arrowIcon: { type: String, value: 'arrow-right' },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
  },
  data: { show: false, draftKey: null as number | null, draftValues: [] as number[], columns: [] as PickerOption[], display: '' },
  observers: {
    value() { this.refreshDisplay() },
    'minTime, maxTime, minuteStep'() {
      if (this.data.show) this.refreshDraft()
    },
  },
  lifetimes: {
    attached() { this.refreshDisplay() },
  },
  methods: {
    /** 时分列补零显示 `08`，不带「时/分」后缀 */
    formatColumns(columns: PickerOption[]): PickerOption[] {
      return columns.map((h) => ({ ...h, text: String(h.value).padStart(2, '0'), children: (h.children ?? []).map((m) => ({ ...m, text: String(m.value).padStart(2, '0') })) }))
    },
    refreshDisplay() {
      const minutes = parseTime(this.properties.value)
      this.setData({ display: minutes === null ? '' : formatTime(minutes) })
    },
    refreshDraft() {
      const bounds = timeBounds(this.properties.minTime, this.properties.maxTime)
      const draftKey = clampTime(this.data.draftKey, bounds, this.properties.minuteStep)
      this.setData({ draftKey, draftValues: timeValues(draftKey), columns: this.formatColumns(timeColumns(bounds, this.properties.minuteStep)) })
    },
    open() {
      if (this.properties.disabled) return
      const bounds = timeBounds(this.properties.minTime, this.properties.maxTime)
      const draftKey = clampTime(parseTime(this.properties.value), bounds, this.properties.minuteStep)
      this.setData({ show: true, draftKey, draftValues: timeValues(draftKey), columns: this.formatColumns(timeColumns(bounds, this.properties.minuteStep)) })
    },
    onPickerChange(e: WechatMiniprogram.CustomEvent<PickerResult>) {
      const bounds = timeBounds(this.properties.minTime, this.properties.maxTime)
      const draftKey = selectedTime(e.detail.selectedValues, bounds, this.properties.minuteStep)
      this.setData({ draftKey, draftValues: timeValues(draftKey) })
    },
    onClose() { this.setData({ show: false, draftKey: null, draftValues: [] }) },
    confirm() {
      if (this.data.draftKey === null || this.properties.disabled) return
      const value = formatTime(this.data.draftKey)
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
