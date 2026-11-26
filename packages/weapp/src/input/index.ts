Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    clickable: Boolean, active: Boolean,
    value: { type: String, optionalTypes: [Number], value: '' },
    type: { type: String, value: 'text' },
    placeholder: { type: String, value: '' },
    inputAlign: { type: String, value: 'left' },
    disabled: { type: Boolean, value: false },
    readonly: { type: Boolean, value: false },
    size: { type: String, value: 'normal' },
    leftIcon: { type: String, value: '' },
    rightIcon: { type: String, value: '' },
    clearable: { type: Boolean, value: false },
    clearIcon: { type: String, value: 'clear' },
    clearTrigger: { type: String, value: 'focus' },
    showPassword: { type: Boolean, value: false },
    maxlength: { type: Number, value: -1 },
    showWordLimit: { type: Boolean, value: false },
    rows: { type: Number, value: 3 },
    autosize: { type: Boolean, value: true },
    error: { type: Boolean, value: false },
    errorMessage: { type: String, value: '' },
    errorMessageAlign: { type: String, value: 'left' },
  },
  data: { focused: false, plain: false, text: '', clickText: '', length: 0, showClear: false, nativeType: 'text', minHeight: '' },
  observers: {
    'value, focused, clearable, clearTrigger, disabled, readonly, clickable, type, plain, rows'() {
      this.refresh()
    },
  },
  lifetimes: {
    attached() {
      this.refresh()
    },
  },
  methods: {
    refresh() {
      const p = this.properties
      const text = p.value === null || p.value === undefined ? '' : String(p.value)
      const nativeType = ({ number: 'number', digit: 'digit', tel: 'number', idcard: 'idcard' } as Record<string, string>)[p.type] ?? 'text'
      this.setData({
        text, clickText: p.type === 'password' && !this.data.plain ? '•'.repeat([...text].length) : text,
        length: [...text].length,
        nativeType,
        showClear: p.clearable && !p.disabled && !p.readonly && !p.clickable && text !== '' && (p.clearTrigger === 'always' || this.data.focused),
        minHeight: `var(--shw-textarea-height, calc(var(--shw-space) * 6 * ${p.rows}))`,
      })
    },
    emitValue(v: string) {
      if (this.properties.disabled || this.properties.readonly || this.properties.clickable) return
      this.setData({ value: v })
      this.triggerEvent('input', v)
    },
    onInput(e: WechatMiniprogram.Input) {
      this.emitValue(e.detail.value)
    },
    onFocus() {
      this.setData({ focused: true })
      this.triggerEvent('focus')
    },
    onBlur() {
      // 延后置失焦，保证点击清除按钮时仍可见
      setTimeout(() => this.setData({ focused: false }), 150)
      this.triggerEvent('blur')
    },
    onConfirm(e: WechatMiniprogram.InputConfirm) {
      this.triggerEvent('confirm', e.detail.value)
    },
    onClear() {
      if (this.properties.disabled || this.properties.readonly || this.properties.clickable) return
      this.emitValue('')
      this.triggerEvent('clear')
    },
    togglePassword() {
      this.setData({ plain: !this.data.plain })
    },
    onClickInput() { if (!this.properties.disabled) this.triggerEvent('clickInput') },
    onClickLeft() { this.triggerEvent('clickLeftIcon') },
    onClickRight() { this.triggerEvent('clickRightIcon') },
  },
})
