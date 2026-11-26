import { addUnit } from '../common/unit'
type Item = string | { src?: string; alt?: string; [key: string]: unknown }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
 properties: { useItemSlot: Boolean, items: { type: Array, value: [] }, autoplay: Boolean, interval: { type: Number, value: 3000 }, duration: { type: Number, value: 300 }, circular: Boolean, indicator: { type: String, value: 'dots' }, initialIndex: Number, height: { type: null, value: 'calc(var(--shw-control-height-lg) * 4)' }, radius: { type: null, value: 'var(--shw-radius)' } },
 data: { current: 0, images: [] as { src?: string; alt?: string; [key: string]: unknown }[], style: '' },
 observers: { items() { this.reset() }, initialIndex() { this.reset(true) }, 'height, radius'() { this.updateStyle() } }, lifetimes: { attached() { this.reset(true); this.updateStyle() } },
 methods: {
  reset(resetIndex = false) { const images = (this.properties.items as Item[]).map(item => typeof item === 'string' ? { src: item } : item); const current = resetIndex || images.length !== this.data.images.length ? Math.floor(this.properties.initialIndex) || 0 : this.data.current; this.setData({ images, current: Math.max(0, Math.min(images.length - 1, current)) }) },
  updateStyle() { this.setData({ style: `height:${addUnit(this.properties.height)};border-radius:${addUnit(this.properties.radius)}` }) },
  change(event: WechatMiniprogram.CustomEvent<{ current: number }>) { const current = event.detail.current; if (current !== this.data.current) { this.setData({ current }); this.triggerEvent('change', { current }) } },
  select(event: WechatMiniprogram.TouchEvent) { const current = Number(event.currentTarget.dataset.index); if (current !== this.data.current) { this.setData({ current }); this.triggerEvent('change', { current }) } },
  click(event: WechatMiniprogram.TouchEvent) { const index = Number(event.currentTarget.dataset.index); if (this.properties.items[index] !== undefined) this.triggerEvent('clickItem', { index, item: this.properties.items[index] }) },
 },
})
