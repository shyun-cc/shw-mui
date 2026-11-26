interface StepItem { title: string; description?: string; time?: string; status?: 'wait' | 'process' | 'finish' | 'error'; icon?: string }
Component({ options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true }, externalClasses: ['custom-class'],
 properties: { items: { type: Array, value: [] }, active: { type: Number, value: 0 }, direction: { type: String, value: 'horizontal' }, iconIndex: { type: Number, value: -1 }, useIconSlot: Boolean, customStyle: String },
 data: { display: [] as Array<StepItem & { status: string; icon: string }> },
 observers: { 'items, active'() { this.update() } }, lifetimes: { attached() { this.update() } },
 methods: { update() { this.setData({ display: (this.properties.items as StepItem[]).map((item, index) => { const status = item.status ?? (index < this.properties.active ? 'finish' : index === this.properties.active ? 'process' : 'wait'); return { ...item, status, icon: item.icon ?? (status === 'finish' ? 'check' : status === 'error' ? 'close' : '') } }) }) } }
})
