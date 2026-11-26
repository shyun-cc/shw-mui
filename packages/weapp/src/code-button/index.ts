interface CodeButtonPrivate { timer?: number; deadline?: number; alive?: boolean }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' }, externalClasses: ['custom-class'],
 properties: { seconds: { type: Number, value: 60 }, text: { type: String, value: '获取验证码' }, countingText: { type: String, value: '{s}s 后重新获取' }, disabled: Boolean, loading: Boolean, loadingText: { type: String, value: '发送中…' }, type: { type: String, value: 'primary' }, size: { type: String, value: 'normal' }, plain: Boolean, round: Boolean, block: Boolean, customStyle: String },
 data: { remaining: 0, label: '获取验证码' },
 observers: { 'text, countingText'() { this.renderLabel() } },
 lifetimes: { attached() { (this as unknown as CodeButtonPrivate).alive = true; this.renderLabel() }, detached() { const self = this as unknown as CodeButtonPrivate; self.alive = false; this.stop() } },
 pageLifetimes: { show() { this.tick() } },
 methods: {
  renderLabel() { this.setData({ label: this.data.remaining > 0 ? this.properties.countingText.split('{s}').join(String(this.data.remaining)) : this.properties.text }) },
  stop() { const self = this as unknown as CodeButtonPrivate; if (self.timer !== undefined) clearInterval(self.timer); self.timer = undefined; self.deadline = 0 },
  tick() { const self = this as unknown as CodeButtonPrivate; if (!self.alive || !self.deadline) return; const remaining = Math.max(0, Math.ceil((self.deadline - Date.now()) / 1000)); this.setData({ remaining, label: remaining > 0 ? this.properties.countingText.split('{s}').join(String(remaining)) : this.properties.text }); if (!remaining) { this.stop(); this.triggerEvent('finish') } },
  start() { const self = this as unknown as CodeButtonPrivate; const seconds = this.properties.seconds; if (!self.alive || this.data.remaining > 0 || !Number.isFinite(seconds) || Math.floor(seconds) <= 0) return false; self.deadline = Date.now() + Math.floor(seconds) * 1000; self.timer = setInterval(() => this.tick(), 1000); this.tick(); return true },
  reset() { this.stop(); this.setData({ remaining: 0 }); this.renderLabel() },
  send() { if (!this.properties.disabled && !this.properties.loading && !this.data.remaining) this.triggerEvent('send') },
 }
})
