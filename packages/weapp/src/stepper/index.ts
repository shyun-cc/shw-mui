import { stepperNext, stepperState } from '../core/index'
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { value: { type: Number, value: 1 }, min: { type: Number, value: 1 }, max: { type: Number, value: Number.MAX_SAFE_INTEGER }, step: { type: Number, value: 1 }, integer: Boolean, disabled: Boolean, inputDisabled: Boolean, unit: String },
 data: { text: '', valid: true, minusDisabled: false, plusDisabled: false },
 observers: { 'value, min, max, step, integer'() { this.refresh() } }, lifetimes: { attached() { this.refresh() } },
 methods: {
  refresh() { const state = stepperState(this.properties.value, this.properties); this.setData({ text: String(state.value), valid: state.valid, minusDisabled: state.minusDisabled, plusDisabled: state.plusDisabled }) },
  apply(next: ReturnType<typeof stepperState>, source: string) { if (!next.valid) return; const changed = next.value !== this.properties.value; this.setData({ value: next.value, text: String(next.value) }); if (next.overlimit) this.triggerEvent('overlimit', { source }); if (changed) this.triggerEvent('change', next.value) },
  move(direction: -1 | 1) { if (this.properties.disabled || (direction < 0 ? this.data.minusDisabled : this.data.plusDisabled)) return; this.apply(stepperNext(this.properties.value, direction, this.properties), direction < 0 ? 'minus' : 'plus') },
  minus() { this.move(-1) }, plus() { this.move(1) },
  input(event: WechatMiniprogram.Input) { this.setData({ text: event.detail.value }) },
  commit() { const text = this.data.text; if (this.properties.disabled || this.properties.inputDisabled || !text.trim() || !Number.isFinite(Number(text))) { this.refresh(); return }; this.apply(stepperState(Number(text), this.properties), 'input') },
 },
})
