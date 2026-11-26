type GroupState = { value: string | number | null; disabled: boolean; type: string }
type Group = WechatMiniprogram.Component.TrivialInstance & { properties: { value: string | number | null; disabled: boolean; type: string }; select(name: string | number): boolean }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 relations: { '../radio-group/index': { type: 'ancestor', linked() { this.update() }, unlinked() { this.update() } } },
 properties: { groupState: { type: null, value: null as GroupState | null }, value: Boolean, name: { type: null, value: null as string | number | null }, label: String, description: String, disabled: Boolean, allowCancel: Boolean },
 data: { checked: false, isDisabled: false, type: 'default' },
 observers: { 'value, name, disabled, groupState'() { this.update() } }, lifetimes: { attached() { this.update() } },
 methods: {
  group(): Group | undefined { return this.properties.name === null ? undefined : this.getRelationNodes('../radio-group/index')[0] as Group | undefined },
  update() { const state = this.properties.groupState ?? this.group()?.properties; this.setData({ checked: state ? state.value === this.properties.name : this.properties.value, isDisabled: this.properties.disabled || !!state?.disabled, type: state?.type ?? 'default' }) },
  select() {
   if (this.data.isDisabled) return
   // Template-owned options use explicit state; slotted Radio keeps relations.
   if (this.properties.groupState) { this.triggerEvent('selectrequest', { value: this.properties.name }); return }
   const group = this.group(), checked = this.data.checked
   if (group) { if (!group.select(this.properties.name!)) return }
   else { if (checked && !this.properties.allowCancel) return; this.setData({ value: !checked }) }
   this.triggerEvent('change', !checked)
  },
 },
})
