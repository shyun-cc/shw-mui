Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 relations: { '../timeline-item/index': { type: 'descendant', linked() { this.updateItems() }, unlinked() { this.updateItems() }, linkChanged() { this.updateItems() } } },
 methods: { updateItems() { const items = this.getRelationNodes('../timeline-item/index'); items.forEach((item, index) => item.setData({ last: index === items.length - 1 })) } },
})
