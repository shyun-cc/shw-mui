import { addUnit } from '../common/unit'
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { src: String, text: String, icon: { type: String, value: 'info' }, size: { type: null, value: 'medium' as string | number }, shape: { type: String, value: 'circle' }, color: String, bg: String },
 data: { failed: false, style: '' },
 observers: { src() { this.setData({ failed: false }) }, 'size, color, bg'() { this.updateStyle() } },
 lifetimes: { attached() { this.updateStyle() } },
 methods: {
  updateStyle() { const { size, color, bg } = this.properties; const width = ({ small: 'var(--shw-control-height-sm)', medium: 'var(--shw-control-height-md)', large: 'var(--shw-control-height-lg)' } as Record<string, string>)[size] || addUnit(size); this.setData({ style: `--shw-avatar-size:${width};${color ? 'color:' + color + ';' : ''}${bg ? 'background:' + bg : ''}` }) },
  onError(event: WechatMiniprogram.CustomEvent) { this.setData({ failed: true }); this.triggerEvent('error', event.detail) },
 },
})
