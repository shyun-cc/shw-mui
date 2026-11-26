Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    readonly: Boolean, useActionSlot: Boolean,
    value: { type: String, value: '' },
    placeholder: { type: String, value: '搜索' },
    searchButtonText: { type: String, value: '搜索' },
    showSearchButton: { type: Boolean, value: true },
    searchMode: { type: String, value: 'confirm' },
    debounceMs: { type: Number, value: 300 },
    showAction: { type: Boolean, value: false },
    actionText: { type: String, value: '取消' },
    disabled: { type: Boolean, value: false },
    maxlength: { type: Number, value: -1 },
    background: { type: String, value: '' },
    searchOnEnter: { type: Boolean, value: true },
    searchButtonPosition: { type: String, value: 'outside' },
    searchButtonRound: { type: Boolean, value: false },
    clearTrigger: { type: String, value: 'focus' },
    clearIcon: { type: String, value: 'close' },
  },
  data: { focused: false },
  observers: { 'readonly, disabled'() { if (this.properties.readonly || this.properties.disabled) { this.stop(); this.setData({ focused: false }) } } },
  lifetimes: {
    detached() { this.stop() },
  },
  methods: {
    click() { if (this.properties.readonly && !this.properties.disabled) this.triggerEvent('click') },
    noop() {},
    stop() {
      const self = this as unknown as { timer?: number }
      if (self.timer) { clearTimeout(self.timer); self.timer = undefined }
    },
    update(v: string) {
      if (this.properties.readonly || this.properties.disabled) return
      const had = this.data.value !== ''
      this.setData({ value: v })
      this.triggerEvent('change', v)
      if (v === '' && had) {
        this.stop()
        this.triggerEvent('clear')
        this.triggerEvent('search', '')
        return
      }
      if (this.data.searchMode === 'input') {
        this.stop()
        const self = this as unknown as { timer?: number }
        self.timer = setTimeout(() => { self.timer = undefined; this.triggerEvent('search', v) }, this.data.debounceMs) as unknown as number
      }
    },
    onInput(e: WechatMiniprogram.Input) { this.update(e.detail.value) },
    onFocus(e: WechatMiniprogram.InputFocus) { this.setData({ focused: true }); this.triggerEvent('focus', e.detail) },
    onBlur(e: WechatMiniprogram.InputBlur) { this.setData({ focused: false }); this.triggerEvent('blur', e.detail) },
    onConfirm() { if (this.data.searchOnEnter) this.search() },
    search() {
      if (this.data.disabled || this.properties.readonly) return
      this.stop()
      this.triggerEvent('search', this.data.value)
    },
    clear() { if (this.properties.readonly || this.properties.disabled) return; this.update(''); this.setData({ focused: true }) },
    cancel() {
      if (this.properties.disabled) return
      this.stop()
      if (this.properties.readonly) { this.triggerEvent('cancel'); return }
      if (this.data.value !== '') { this.setData({ value: '' }); this.triggerEvent('change', '') }
      this.setData({ focused: false })
      this.triggerEvent('cancel')
    },
  },
})
