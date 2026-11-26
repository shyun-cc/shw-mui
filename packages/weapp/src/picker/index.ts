import { resolvePicker, type PickerResult } from '../core/index'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    optionMarquee: { type: Boolean, value: false },
    columnLabels: { type: Array, value: [] as string[] },
    columns: { type: Array, value: [] },
    value: { type: Array, value: [] },
    title: { type: String, value: '' },
    showToolbar: { type: Boolean, value: true },
    cancelButtonText: { type: String, value: '取消' },
    confirmButtonText: { type: String, value: '确认' },
    loading: { type: Boolean, value: false },
    readonly: { type: Boolean, value: false },
    visibleOptionNum: { type: Number, value: 5 },
    fieldNames: { type: Object, value: {} },
  },
  data: { marquee: {} as Record<string, { distance: number; duration: number }>, cols: [] as unknown[], indexes: [] as number[], result: null as PickerResult | null },
  observers: {
    optionMarquee() { this.measureLabels() },
    'columns, value, fieldNames'() {
      // model:value 回写会把新数组再传回来：内容未变时跳过，避免与页面互相 setData 形成死循环（#17 实测）
      const p = this.properties
      const key = JSON.stringify([p.columns, p.fieldNames])
      const self = this as unknown as { lastKey?: string }
      if (key === self.lastKey && JSON.stringify(p.value) === JSON.stringify(this.data.result?.selectedValues)) return
      self.lastKey = key
      this.resolve()
    },
  },
  lifetimes: {
    attached() {
      this.resolve()
    },
  },
  pageLifetimes: { resize() { this.measureLabels() } },
  methods: {
    measureLabels() {
      wx.nextTick(() => {
        const snapshot = JSON.stringify([this.data.cols, this.data.indexes, this.properties.optionMarquee])
        const query = this.createSelectorQuery()
        query.selectAll(".shw-picker__label-window").boundingClientRect()
        query.selectAll(".shw-picker__label").boundingClientRect()
        query.exec((rects) => {
          if (snapshot !== JSON.stringify([this.data.cols, this.data.indexes, this.properties.optionMarquee])) return
          const windows = rects[0] as WechatMiniprogram.BoundingClientRectCallbackResult[]
          const labels = rects[1] as WechatMiniprogram.BoundingClientRectCallbackResult[]
          const marquee: Record<string, { distance: number; duration: number }> = {}
          if (this.properties.optionMarquee) windows?.forEach((box, i) => {
            const distance = Math.ceil((labels[i]?.width ?? 0) - box.width)
            if (box.width > 0 && distance > 1) marquee[box.dataset.key] = { distance, duration: Math.max(4, distance / 24 / 0.3) }
          })
          this.setData({ marquee })
        })
      })
    },
    resolve(changed?: { column: number; index: number }) {
      const p = this.properties
      const prev = (this.data.result?.selectedValues ?? p.value) as (string | number)[]
      const { columns, result } = resolvePicker(p.columns, changed ? prev : (p.value as (string | number)[]), p.fieldNames, changed)
      this.setData({ cols: columns, indexes: result.selectedIndexes, result, marquee: {} }, () => this.measureLabels())
      return result
    },
    onChange(e: WechatMiniprogram.PickerViewChange) {
      const next = e.detail.value as number[]
      const column = next.findIndex((v, i) => v !== this.data.indexes[i])
      if (column < 0) return
      if (this.properties.readonly || this.properties.loading) {
        this.setData({ indexes: this.data.indexes })
        return
      }
      const prev = JSON.stringify(this.data.result?.selectedValues)
      const r = this.resolve({ column, index: next[column] })
      // 不回写 value：数组经 model: 往返会被当作新值无限同步（#17 实测），由页面在 change 中自行设置
      if (JSON.stringify(r.selectedValues) !== prev) this.triggerEvent('change', { ...r, columnIndex: column })
    },
    onCancel() { this.triggerEvent('cancel', this.data.result) },
    onConfirm() { this.triggerEvent('confirm', this.data.result) },
  },
})
