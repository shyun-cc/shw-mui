import { addUnit } from '../common/unit'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    type: { type: String, value: 'circular' },
    size: { type: null, value: '' },
    color: { type: String, value: '' },
    vertical: { type: Boolean, value: false },
    textSize: { type: null, value: '' },
    textColor: { type: String, value: '' },
  },
  data: { iconStyle: '', textStyle: '', dots: Array.from({ length: 12 }, (_, i) => i) },
  observers: {
    'size, color, textSize, textColor'(size: string | number, color: string, textSize: string | number, textColor: string) {
      const s = addUnit(size)
      this.setData({
        iconStyle: [s ? `width: ${s}; height: ${s}` : '', color ? `color: ${color}` : ''].filter(Boolean).join('; '),
        textStyle: [textSize !== '' ? `font-size: ${addUnit(textSize)}` : '', textColor || color ? `color: ${textColor || color}` : ''].filter(Boolean).join('; '),
      })
    },
  },
})
