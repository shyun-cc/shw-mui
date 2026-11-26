Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
 properties: { name: { type: null, value: '' }, icon: String, image: String, text: String, value: { type: null, value: '' }, badge: { type: null, value: '' }, dot: Boolean, useIconSlot: Boolean },
 data: { border: true, square: false, clickable: false },
 relations: { '../grid/index': { type: 'ancestor' } },
 methods: { click() { if (this.data.clickable) this.triggerEvent('click', { name: this.properties.name }) } },
})
