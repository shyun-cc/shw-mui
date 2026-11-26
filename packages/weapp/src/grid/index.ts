import { addUnit } from '../common/unit'
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { column: { type: Number, value: 4 }, border: { type: Boolean, value: true }, square: Boolean, gutter: { type: null, value: 0 as number | string }, clickable: Boolean },
 data: { style: '' },
 relations: { '../grid-item/index': { type: 'descendant', linked() { this.update() } } },
 observers: { 'column, border, square, gutter, clickable'() { this.update() } }, lifetimes: { attached() { this.update() } },
 methods: { update() {
  const { column, gutter, border, square, clickable } = this.properties
  const columns = Number.isFinite(column) && column >= 1 ? Math.floor(column) : 4
  const gap = addUnit(gutter) || '0px'
  this.setData({ style: `--shw-grid-gap:${gap};--shw-grid-item-width:calc((100% - ${gap} * ${columns - 1}) / ${columns})` })
  this.getRelationNodes('../grid-item/index').forEach(item => item.setData({ border, square, clickable }))
 } },
})
