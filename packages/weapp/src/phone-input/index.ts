import { normalizePhone } from '../core/phone'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    value: { type: String, optionalTypes: [Number], value: '' },
    type: { type: String, value: 'number' },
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
    rows: { type: Number, value: 3 },
    autosize: { type: Boolean, value: true },
    error: { type: Boolean, value: false },
    errorMessage: { type: String, value: '' },
    errorMessageAlign: { type: String, value: 'left' },
  },
  data: { text: '' },
  observers: { value(value: string | number) { this.setData({ text: normalizePhone(value) }) } },
  lifetimes: { attached() { this.setData({ text: normalizePhone(this.properties.value) }) } },
  methods: {
    onInput(e: { detail: string; currentTarget: { dataset: Record<string, string> } }) {
      const raw = e.detail
      const value = normalizePhone(raw)
      // 子 Input 已保存 raw；即使 value 等于旧值也要重新下发。
      if (raw !== value) this.setData({ text: raw }, () => this.setData({ text: value }))
      else this.setData({ text: value })
      this.triggerEvent('input', value)
    },
    onConfirm(e: { detail: string; currentTarget: { dataset: Record<string, string> } }) { this.triggerEvent('confirm', normalizePhone(e.detail)) },
    onFocus() { this.triggerEvent('focus') },
    onBlur() { this.triggerEvent('blur') },
    onClear() { this.triggerEvent('clear') },
    onClickInput() { this.triggerEvent('clickInput') },
    onClickLeft() { this.triggerEvent('clickLeftIcon') },
    onClickRight() { this.triggerEvent('clickRightIcon') },
  },
})
