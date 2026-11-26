import { showActionSheet } from '../feedback/api'
interface Action { text: string; icon?: string; type?: string; disabled?: boolean }
interface Private { detached?: boolean }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { actions: { type: Array, value: [] }, max: { type: Number, value: 4 } },
 data: { visible: [] as Action[], cutoff: 0, overflow: false, pending: false },
 observers: { 'actions, max'() { this.update() } }, lifetimes: { attached() { this.update() }, detached() { (this as unknown as Private).detached = true } },
 methods: {
  update() { const limit = Number.isFinite(this.properties.max) ? Math.max(1, Math.floor(this.properties.max)) : 4; const actions = this.properties.actions as Action[], overflow = actions.length > limit, cutoff = overflow ? limit - 1 : actions.length; this.setData({ visible: actions.slice(0, cutoff), cutoff, overflow }) },
  choose(index: number) { const action = this.properties.actions[index] as Action; if (action && !action.disabled) this.triggerEvent('click', { index, action }) },
  click(event: WechatMiniprogram.CustomEvent) { this.choose(Number(event.currentTarget.dataset.index)) },
  async more() {
   if (this.data.pending) return
   this.setData({ pending: true }); const source = JSON.stringify(this.properties.actions), offset = this.data.cutoff, self = this as unknown as Private
   try { const result = await showActionSheet({ itemList: (this.properties.actions as Action[]).slice(offset).map(action => ({ name: action.text, icon: action.icon, disabled: action.disabled, type: action.type === 'danger' ? 'danger' : undefined })) }); if (!self.detached && source === JSON.stringify(this.properties.actions)) this.choose(offset + result.tapIndex) }
   catch (error) { if (!self.detached && (error as Error).message !== 'showActionSheet:fail cancel') { console.error(error); this.triggerEvent('error', { error }) } }
   finally { if (!self.detached) this.setData({ pending: false }) }
  },
 },
})
