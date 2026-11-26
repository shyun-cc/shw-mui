import {
  selectionSheetOptions, selectionSheetValues, selectionSheetResult,
  type SelectionSheetKey, type SelectionSheetValue, type SelectionSheetOption,
} from '../core/selection-sheet'

interface Private { handled?: boolean; detached?: boolean }

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  properties: {
    show: { type: Boolean, value: false },
    // 数组保持单向传入，确认时只发 change，不对 value 做 setData。
    value: { type: null, value: null },
    options: { type: Array, value: [] },
    multiple: { type: Boolean, value: false },
    columns: { type: Number, value: 1 },
    title: { type: String, value: '请选择' },
    description: { type: String, value: '' },
    disabled: { type: Boolean, value: false },
    resettable: { type: Boolean, value: false },
    cancelText: { type: String, value: '取消' },
    resetText: { type: String, value: '重置' },
    confirmText: { type: String, value: '确认' },
    emptyText: { type: String, value: '暂无选项' },
    safeAreaInsetBottom: { type: Boolean, value: true },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
    customStyle: { type: String, value: '' },
  },
  data: {
    draft: [] as SelectionSheetKey[],
    entries: [] as (SelectionSheetOption & { index: number; selected: boolean })[],
    confirmDisabled: true,
  },
  observers: {
    show(show: boolean) {
      const self = this as unknown as Private
      self.handled = !show
      if (show) this.initialize()
    },
    'value.**, multiple'() { this.initialize() },
    'options.**, disabled'() { this.renderDraft(this.data.draft) },
  },
  lifetimes: {
    attached() {
      const self = this as unknown as Private
      self.handled = !this.properties.show
      this.initialize()
    },
    detached() { const self = this as unknown as Private; self.detached = true; self.handled = true },
  },
  methods: {
    currentOptions(): SelectionSheetOption[] {
      return selectionSheetOptions(this.properties.options as SelectionSheetOption[])
    },
    initialize() {
      this.renderDraft(selectionSheetValues(this.properties.value as SelectionSheetValue, this.properties.multiple, this.currentOptions()))
    },
    renderDraft(values: SelectionSheetKey[]) {
      const options = this.currentOptions()
      const draft = selectionSheetValues(values, this.properties.multiple, options)
      this.setData({
        draft,
        entries: options.map((option, index) => ({ ...option, index, selected: draft.includes(option.value) })),
        confirmDisabled: this.properties.disabled || (!this.properties.multiple && !draft.length),
      })
    },
    active(): boolean {
      const self = this as unknown as Private
      return !self.detached && !self.handled && this.properties.show
    },
    select(event: WechatMiniprogram.CustomEvent) {
      if (!this.active() || this.properties.disabled) return
      const option = this.currentOptions()[Number(event.currentTarget.dataset.index)]
      if (!option || option.disabled) return
      const draft = selectionSheetValues(this.data.draft, this.properties.multiple, this.currentOptions())
      const next = this.properties.multiple
        ? draft.includes(option.value) ? draft.filter(key => key !== option.value) : [...draft, option.value]
        : [option.value]
      this.renderDraft(next)
    },
    close(): boolean {
      if (!this.active()) return false
      ;(this as unknown as Private).handled = true
      this.setData({ show: false })
      return true
    },
    confirm() {
      if (!this.active() || this.properties.disabled) return
      const result = selectionSheetResult(this.data.draft, this.properties.multiple, this.currentOptions())
      if (!this.properties.multiple && result.value === null) return
      if (this.close()) this.triggerEvent('change', result)
    },
    reset() {
      if (!this.active() || this.properties.disabled) return
      this.renderDraft([])
      this.triggerEvent('reset')
    },
    left() {
      if (this.properties.resettable) this.reset()
      else if (this.close()) this.triggerEvent('cancel', { reason: 'button' })
    },
    cancel() { if (this.close()) this.triggerEvent('cancel', { reason: 'close' }) },
    overlay() { if (this.close()) this.triggerEvent('cancel', { reason: 'overlay' }) },
  },
})
