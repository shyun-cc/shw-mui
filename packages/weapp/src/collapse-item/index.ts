import { collapseValues, type CollapseValue } from '../core/index'
type Group = WechatMiniprogram.Component.TrivialInstance & { properties: { value: CollapseValue; accordion: boolean }; toggle(name: string | number): void }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
 properties: { name: { type: null, value: '' as string | number }, title: String, value: String, disabled: Boolean, useTitleSlot: Boolean, useExtraSlot: Boolean },
 data: { expanded: false },
 relations: { '../collapse/index': { type: 'ancestor', linked() { this.update() }, unlinked() { this.update() } } },
 observers: { name() { this.update() } }, lifetimes: { attached() { this.update() } },
 methods: {
  group(): Group | undefined { return this.getRelationNodes('../collapse/index')[0] as Group | undefined },
  update() { const group = this.group(); this.setData({ expanded: !!group && collapseValues(group.properties.value, group.properties.accordion).includes(this.properties.name) }) },
  toggle() { const group = this.group(); if (!group || this.properties.disabled) return; const next = !this.data.expanded; group.toggle(this.properties.name); this.triggerEvent('change', next) },
 },
})
