import { toggleCollapse, type CollapseValue, type CollapseName } from '../core/index'
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { value: { type: null, value: [] as CollapseValue }, accordion: Boolean },
 relations: { '../collapse-item/index': { type: 'descendant', linked(target) { target.update() } } },
 observers: { 'value, accordion'() { this.getRelationNodes('../collapse-item/index').forEach(item => item.update()) } },
 methods: { toggle(name: CollapseName) { const value = toggleCollapse(this.properties.value, name, this.properties.accordion); this.setData({ value }); this.triggerEvent('change', value) } },
})
