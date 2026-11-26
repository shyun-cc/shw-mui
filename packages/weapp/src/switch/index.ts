import { addUnit } from '../common/unit'
Component({ options: { virtualHost: true, styleIsolation: 'apply-shared' }, externalClasses: ['custom-class'],
 properties: { ariaLabel: { type: String, value: '开关' }, value: { type: null, value: false }, activeValue: { type: null, value: true }, inactiveValue: { type: null, value: false }, disabled: Boolean, loading: Boolean, size: { type: null, value: '' }, customStyle: String },
 data: { checked: false, style: '' },
 observers: { 'value, activeValue, size, customStyle'() { this.update() } },
 lifetimes: { attached() { this.update() } },
 methods: {
  update() { this.setData({ checked: this.properties.value === this.properties.activeValue, style: (this.properties.size === '' ? '' : '--shw-switch-size:' + addUnit(this.properties.size) + ';') + this.properties.customStyle }) },
  toggle() { if (this.properties.disabled || this.properties.loading) return; const value = this.data.checked ? this.properties.inactiveValue : this.properties.activeValue; this.setData({ value }); this.triggerEvent('change', value) },
 }
})
