import { NUMBER_KEYS, applyNumberKey, applyIdCardKey, type NumberKey } from '../core/index'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    type: { type: String, value: 'number' },
    show: { type: Boolean, value: false },
    overlay: { type: Boolean, value: true },
    closeOnClickOverlay: { type: Boolean, value: true },
    value: { type: String, value: '' },
    title: { type: String, value: '' },
    description: { type: String, value: '' },
    placeholder: { type: String, value: '请输入' },
    errorMessage: { type: String, value: '' },
    maxIntegerLength: { type: Number, value: 9 },
    decimalLength: { type: Number, value: 2 },
    allowNegative: { type: Boolean, value: false },
    cancelText: { type: String, value: '取消' },
    confirmText: { type: String, value: '确认' },
    closeText: { type: String, value: '收起' },
    zIndex: { type: Number, value: 100 },
    customStyle: { type: String, value: '' },
    portalStyle: { type: String, value: '' },
    useFooterSlot: { type: Boolean, value: false },
  },
  data: { keys: NUMBER_KEYS, showDecimal: true },
  observers: {
    'type, decimalLength, allowNegative'(type: string, decimalLength: number, allowNegative: boolean) {
      const showDecimal = !Number.isFinite(decimalLength) || Math.floor(decimalLength) > 0
      this.setData({ showDecimal, keys: NUMBER_KEYS.map(key => key === '.' ? type === 'idcard' ? 'X' : !showDecimal && allowNegative ? '-' : key : key) })
    },
  },
  methods: {
    onKey(e: WechatMiniprogram.CustomEvent) {
      const p = this.properties
      if (!p.show) return
      const key = e.currentTarget.dataset.key as NumberKey
      if (p.type !== 'idcard' && key === '-' && (this.data.showDecimal || !p.allowNegative)) return
      const next = p.type === 'idcard' ? applyIdCardKey(p.value, key) : applyNumberKey(p.value, key, p.maxIntegerLength, p.decimalLength)
      if (next !== p.value) this.triggerEvent('input', next)
    },
    onCancel() { if (this.properties.show) this.triggerEvent('cancel') },
    onConfirm() { if (this.properties.show) this.triggerEvent('confirm') },
    onClose() { if (this.properties.show) this.triggerEvent('close') },
    // 只转发点击意图，避免 Popup 自行改 show 与父级回写产生重复 close。
    onClickOverlay() { if (this.properties.overlay && this.properties.closeOnClickOverlay) this.onClose() },
  },
})
