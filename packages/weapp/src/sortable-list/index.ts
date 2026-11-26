import { reorderItems, sortableIds, sortablePlacement } from '../core/index'
type Item = Record<string, unknown> & { label: string; icon?: string }
type Touch = { currentTarget: { dataset: { index?: string | number } }; touches: { clientY: number }[] }
interface Drag { index: number; startY: number; step: number; target: number }
const drags = new WeakMap<object, Drag>()
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { items: { type: Array, value: [] as Item[] }, keyField: { type: String, value: 'id' }, handle: { type: Boolean, value: true }, removeText: { type: String, value: '移除' } },
 data: { list: [] as Item[], styles: [] as string[], dragIndex: -1 },
 observers: { 'items, keyField, handle'() { drags.delete(this); const items = this.properties.items as Item[]; this.setData({ list: items.map((item,index) => ({ ...item, _sortKey: `${typeof item[this.properties.keyField]}:${String(item[this.properties.keyField] ?? index)}` })), styles: items.map(() => ''), dragIndex: -1 }) } },
 lifetimes: { detached() { drags.delete(this) } },
 methods: {
  start(event: Touch) {
   const index = Number(event.currentTarget.dataset.index), touch = event.touches[0]
   if (!Number.isInteger(index) || !touch || event.touches.length !== 1 || drags.has(this) || !sortableIds(this.data.list, this.properties.keyField) || this.data.list.length < 2 || index < 0 || index >= this.data.list.length) return
   const state: Drag = { index, startY: touch.clientY, step: 0, target: index }; drags.set(this, state); this.setData({ dragIndex: index })
   this.createSelectorQuery().selectAll('.shw-sortable-row').boundingClientRect().exec(([rects]) => { if (drags.get(this) !== state) return; const rows = (rects || []) as WechatMiniprogram.BoundingClientRectCallbackResult[]; state.step = rows.length > 1 ? rows[1].top - rows[0].top : rows[0]?.height || 0 })
  },
  longpress(event: Touch) { if (!this.properties.handle) this.start(event) },
  move(event: Touch) { const state = drags.get(this); if (!state) return; if (event.touches.length !== 1) { this.cancel(); return }; if (!state.step) return; const next = sortablePlacement(this.data.list.length, state.index, event.touches[0].clientY - state.startY, state.step); state.target = next.target; this.setData({ styles: next.shifts.map(offset => offset ? `transform:translateY(${offset}px)` : '') }) },
  end() { const state = drags.get(this); drags.delete(this); if (!state) return; const list = reorderItems(this.data.list, state.index, state.target); this.setData({ list, styles: list.map(() => ''), dragIndex: -1 }); if (state.target !== state.index) this.triggerEvent('sort', { ids: sortableIds(list, this.properties.keyField) }) },
  cancel() { drags.delete(this); this.setData({ styles: this.data.list.map(() => ''), dragIndex: -1 }) },
  rowEnd() { if (!this.properties.handle) this.end() }, rowCancel() { if (!this.properties.handle) this.cancel() },
  remove(event: Touch) { this.cancel(); this.triggerEvent('remove', { index: Number(event.currentTarget.dataset.index) }) },
  noop() {},
 },
})
