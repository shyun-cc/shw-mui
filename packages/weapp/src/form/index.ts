import { cloneModel, hasRequiredRule, validateForm, type FormError, type FormRules } from '../core/index'

type Item = WechatMiniprogram.Component.TrivialInstance & { data: { prop: string } }

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  relations: {
    '../form-item/index': {
      type: 'descendant',
      linked() { wx.nextTick(() => this.sync()) },
      unlinked() { wx.nextTick(() => this.sync()) },
    },
  },
  properties: {
    model: { type: Object, value: {} },
    rules: { type: Object, value: {} },
    labelPosition: { type: String, value: 'top' },
    labelWidth: { type: null, value: '' },
    colon: { type: Boolean, value: false },
    requiredPosition: { type: String, value: '' },
    validateFirst: { type: Boolean, value: false },
    scrollToError: { type: Boolean, value: true },
  },
  observers: {
    'labelPosition, labelWidth, colon, requiredPosition, rules'() { this.sync() },
    model(model: Record<string, unknown>) {
      // 失败后实时：已有错误的字段在值变化时重新校验
      const self = this as unknown as { errors: Record<string, string>; snap: Record<string, string> }
      if (!self.errors) return
      const changed = Object.keys(self.errors).filter((n) => JSON.stringify(model[n]) !== self.snap[n])
      if (changed.length) this.validate(changed)
    },
  },
  lifetimes: {
    created() {
      const self = this as unknown as { errors: Record<string, string>; snap: Record<string, string>; customRules: FormRules | null; initial: unknown }
      self.errors = {}
      self.snap = {}
      self.customRules = null
    },
    attached() {
      ;(this as unknown as { initial: unknown }).initial = cloneModel(this.data.model)
      this.sync()
    },
  },
  methods: {
    items(): Item[] { return this.getRelationNodes('../form-item/index') as Item[] },
    currentRules(): FormRules {
      return (this as unknown as { customRules: FormRules | null }).customRules ?? (this.data.rules as FormRules)
    },
    /** 下发标签配置、必填与错误到各 FormItem */
    sync() {
      const rules = this.currentRules()
      const errors = (this as unknown as { errors: Record<string, string> }).errors ?? {}
      for (const item of this.items()) {
        const prop = item.data.prop as string
        item.applyForm({
          labelPosition: this.data.labelPosition, labelWidth: this.data.labelWidth, colon: this.data.colon, requiredPosition: this.data.requiredPosition,
          ruleRequired: prop ? hasRequiredRule(rules, prop) : false, formError: prop ? errors[prop] ?? '' : '',
        })
      }
    },
    order(): string[] {
      const names = this.items().map((i) => i.data.prop as string).filter(Boolean)
      return [...names, ...Object.keys(this.currentRules()).filter((n) => !names.includes(n))]
    },
    async validate(names?: string[]): Promise<FormError[]> {
      const self = this as unknown as { errors: Record<string, string>; snap: Record<string, string> }
      const model = this.data.model as Record<string, unknown>
      const target = names ?? this.order()
      const list = await validateForm(model, this.currentRules(), target, this.data.validateFirst)
      const next = { ...self.errors }
      for (const n of target) { delete next[n]; delete self.snap[n] }
      for (const e of list) { next[e.name] = e.message; self.snap[e.name] = JSON.stringify(model[e.name]) }
      self.errors = next
      this.sync()
      return list
    },
    async submit() {
      const list = await this.validate()
      if (!list.length) { this.triggerEvent('submit', cloneModel(this.data.model)); return }
      this.triggerEvent('failed', { errors: list })
      if (!this.data.scrollToError) return
      const item = this.items().find((i) => i.data.prop === list[0].name)
      if (!item) return
      item.createSelectorQuery().select('.shw-form-item').boundingClientRect().selectViewport().scrollOffset().exec((res) => {
        const rect = res[0] as WechatMiniprogram.BoundingClientRectCallbackResult | null
        const vp = res[1] as WechatMiniprogram.ScrollOffsetCallbackResult | null
        if (rect && vp) wx.pageScrollTo({ scrollTop: Math.max(0, vp.scrollTop + rect.top - 80), duration: 300 })
      })
    },
    resetValidation(names?: string[]) {
      const self = this as unknown as { errors: Record<string, string>; snap: Record<string, string> }
      if (!names) { self.errors = {}; self.snap = {} } else for (const n of names) { delete self.errors[n]; delete self.snap[n] }
      this.sync()
    },
    reset() {
      this.resetValidation()
      this.triggerEvent('reset', cloneModel((this as unknown as { initial: unknown }).initial))
    },
    /** 传入含 validator / RegExp 的规则（properties 无法传函数） */
    setRules(rules: FormRules) {
      ;(this as unknown as { customRules: FormRules | null }).customRules = rules
      this.sync()
    },
  },
})
