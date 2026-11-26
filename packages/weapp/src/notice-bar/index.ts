Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { type: { type: String, value: 'info' }, icon: { type: String, value: 'info' }, text: String, wrapable: Boolean, closeable: Boolean, scrollable: Boolean },
 data: { visible: true },
 methods: { close() { if (this.data.visible) { this.setData({ visible: false }); this.triggerEvent('close') } } },
})
