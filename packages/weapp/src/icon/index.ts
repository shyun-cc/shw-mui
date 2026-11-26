import { iconFontRegistry } from './registry'
const warned = new Set<string>()
interface Private { unsubscribe?: () => void }
import { addUnit } from '../common/unit'
import { ICON_FAMILY, ICON_NAMES, ICON_PREFIX } from './iconfont'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    name: { type: String, value: '' },
    size: { type: null, value: '' },
    color: { type: String, value: '' },
  },
  data: { cls: '', style: '' },
  observers: { 'name, size, color'() { this.updateIcon() } },
  lifetimes: {
    attached() {
      ;(this as unknown as Private).unsubscribe = iconFontRegistry.subscribe(() => this.updateIcon())
      this.updateIcon()
    },
    detached() { (this as unknown as Private).unsubscribe?.() },
  },
  methods: {
    updateIcon() {
      const { name, size, color } = this.properties
      const font = (ICON_NAMES as readonly string[]).includes(name) ? { family: ICON_FAMILY, prefix: ICON_PREFIX } : iconFontRegistry.resolve(name)
      if (!font && name && !warned.has(name)) { warned.add(name); console.warn(`[shw-mui] Unknown icon: ${name}`) }
      const style = [size !== '' ? `font-size: ${addUnit(size)}` : '', color ? `color: ${color}` : '', font ? `font-family: ${font.family}` : ''].filter(Boolean).join('; ')
      this.setData({ cls: font ? `${font.family} ${font.prefix}-${name}` : '', style })
    },
    onTap() { this.triggerEvent('click') },
  },
})
