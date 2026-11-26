import { addUnit } from '../common/unit'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    clickable: Boolean, active: Boolean,
    label: { type: String, value: '' },
    labelWidth: { type: null, value: '' },
    labelAlign: { type: String, value: 'left' },
    required: { type: Boolean, value: false },
    colon: { type: Boolean, value: false },
    requiredPosition: { type: String, value: '' },
    center: { type: Boolean, value: false },
    border: { type: Boolean, value: false },
    useInputSlot: { type: Boolean, value: false },
    useButtonSlot: { type: Boolean, value: false },
    // 以下透传 Input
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
    clearTrigger: { type: String, value: 'focus' },
    showPassword: { type: Boolean, value: false },
    maxlength: { type: Number, value: -1 },
    showWordLimit: { type: Boolean, value: false },
    rows: { type: Number, value: 3 },
    error: { type: Boolean, value: false },
    errorMessage: { type: String, value: '' },
    errorMessageAlign: { type: String, value: 'left' },
  },
  data: { labelStyle: '' },
  observers: {
    'labelWidth, labelAlign'(w: string | number, align: string) {
      this.setData({ labelStyle: align !== 'top' && w !== '' ? `width: ${addUnit(w)}` : '' })
    },
  },
  methods: {
    onInput(e: WechatMiniprogram.CustomEvent) {
      this.setData({ value: e.detail })
      this.triggerEvent('input', e.detail)
    },
    relay(e: WechatMiniprogram.CustomEvent) {
      this.triggerEvent(e.type, e.detail)
    },
  },
})
