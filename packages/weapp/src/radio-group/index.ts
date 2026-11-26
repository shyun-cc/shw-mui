Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' }, externalClasses: ['custom-class'],
 relations: { '../radio/index': { type: 'descendant', linked(target) { target.update() } } },
 properties: { value: { type: null, value: null as string | number | null }, options: { type: Array, value: [] }, direction: { type: String, value: 'horizontal' }, type: { type: String, value: 'default' }, allowCancel: Boolean, disabled: Boolean, columns: { type: Number, value: 0 }, shape: { type: String, value: 'round' }, customStyle: String },
 data: { gridStyle: '' },
 observers: { 'value, disabled, type, columns'() { this.update() } }, lifetimes: { ready() { this.update() } },
 methods: {
  onOptionSelect(event: WechatMiniprogram.CustomEvent<{ value: string | number }>) { this.select(event.detail.value) },
  update() { const columns = this.properties.columns; this.setData({ gridStyle: Number.isFinite(columns) && columns >= 1 ? 'display:grid;grid-template-columns:repeat(' + Math.floor(columns) + ', minmax(0, 1fr));width:100%;' : '' }); for (const item of this.getRelationNodes('../radio/index')) item.update() },
  select(name: string | number) {
   const option = (this.properties.options as { value: string | number; disabled?: boolean }[]).find(item => item.value === name)
   if (this.properties.disabled || option?.disabled || (this.properties.value === name && !this.properties.allowCancel)) return false
   const value = this.properties.value === name ? null : name
   this.setData({ value }); this.triggerEvent('change', value); return true
  },
 },
})
