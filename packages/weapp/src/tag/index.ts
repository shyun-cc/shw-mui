import { tagColorStyle } from '../core/index'
Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    color: String, textColor: String, closeable: Boolean,
    type: { type: String, value: 'default' },
    variant: { type: String, value: 'light' },
    size: { type: String, value: 'medium' },
    round: { type: Boolean, value: false },
    dot: { type: Boolean, value: false },
    customStyle: { type: String, value: '' },
  },
  data: { colorStyle: '' },
  observers: { 'color, textColor, variant'() { this.updateColor() } },
  lifetimes: { attached() { this.updateColor() } },
  methods: {
    updateColor() { this.setData({ colorStyle: Object.entries(tagColorStyle(this.properties.color, this.properties.textColor, this.properties.variant)).map(([key, value]) => `${key}:${value}`).join(';') }) },
    close() { this.triggerEvent('close') },
  },
})
