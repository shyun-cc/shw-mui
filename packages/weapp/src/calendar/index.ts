import { showToast } from '../feedback/api'
import { initialTimeParts, joinDateTime, splitDateTime, type PickerOption, type PickerResult } from '../core/index'

const timeColumn = (count: number): PickerOption[] => Array.from({ length: count }, (_, index) => {
  const value = String(index).padStart(2, '0')
  return { text: value, value }
})
const timeColumns = [timeColumn(24), timeColumn(60), timeColumn(60)]

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    value: { type: String, value: '' },
    title: { type: String, value: '选择日期' },
    label: { type: String, value: '' },
    labelInline: { type: Boolean, value: false },
    placeholder: { type: String, value: '请选择日期' },
    dayInfo: { type: Object, value: {} }, rangeStartText: String, rangeEndText: String,
    minDate: { type: String, value: '' },
    maxDate: { type: String, value: '' },
    clearable: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    arrowIcon: { type: String, value: 'arrow-right' },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
    /** 时间设置（#316）：'' 只选日期；'minute' 增加 HH:mm；'second' 增加 HH:mm:ss */
    time: { type: String, value: '' },
  },
  data: {
    show: false, temp: '', timeParts: [] as string[], timeText: '', display: '',
    timeShow: false, timeDraft: [] as string[], timeColumns: [] as PickerOption[][],
    timeColumnLabels: [] as string[],
  },
  observers: {
    'value, time'(value: string, time: string) {
      // 无时间模式下，带时间部分的值只显示日期
      this.setData({ display: time ? value : (splitDateTime(value).date || value) })
    },
  },
  methods: {
    open() {
      if (this.data.disabled) return
      const date = splitDateTime(this.data.value).date
      const timeParts = this.data.time ? initialTimeParts(this.data.value, this.data.time) : []
      this.setData({ temp: date, timeParts, timeText: timeParts.join(':'), timeShow: false, timeDraft: [], show: true })
      const panel = this.selectComponent('#panel') as unknown as { reset(f: string): void } | null
      panel?.reset(date)
    },
    onSelect(e: WechatMiniprogram.CustomEvent) { this.setData({ temp: e.detail as unknown as string }) },
    openTime() {
      if (!this.data.show || !this.data.time || this.data.disabled) return
      const count = this.data.time === 'second' ? 3 : 2
      this.setData({
        timeDraft: [...this.data.timeParts], timeShow: true,
        timeColumns: timeColumns.slice(0, count),
        timeColumnLabels: ['小时', '分钟', '秒'].slice(0, count),
      })
    },
    onTimeChange(e: WechatMiniprogram.CustomEvent<PickerResult>) {
      if (!this.data.timeShow || this.data.disabled) return
      this.setData({ timeDraft: e.detail.selectedValues.map(String) })
    },
    closeTime() { this.setData({ timeShow: false, timeDraft: [] }) },
    confirmTime() {
      if (!this.data.show || !this.data.timeShow || this.data.disabled) return
      const timeParts = [...this.data.timeDraft]
      this.setData({ timeParts, timeText: timeParts.join(':'), timeShow: false, timeDraft: [] })
    },
    onClose() { this.setData({ show: false, timeShow: false, timeDraft: [] }) },
    confirm() {
      if (!this.data.temp || this.data.disabled) return
      const panel = this.selectComponent('#panel') as unknown as { isDateDisabled(date: string): boolean } | null
      if (!panel || panel.isDateDisabled(this.data.temp)) { showToast({ title: '所选日期不可用' }); return }
      const value = joinDateTime(this.data.temp, this.data.timeParts, this.data.time)
      this.setData({ show: false, timeShow: false, timeDraft: [], value })
      this.triggerEvent('change', value)
    },
    clear() {
      if (this.data.disabled) return
      this.setData({ value: '' })
      this.triggerEvent('change', '')
    },
  },
})
