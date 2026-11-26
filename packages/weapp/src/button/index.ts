Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { name: { type: null, value: '' },
    variant: { type: String, value: 'default' },
    openType: { type: String, value: '' },
    phoneNumberNoQuotaToast: { type: Boolean, value: true },
    sessionFrom: { type: String, value: '' },
    sendMessageTitle: { type: String, value: '' },
    sendMessagePath: { type: String, value: '' },
    sendMessageImg: { type: String, value: '' },
    showMessageCard: { type: Boolean, value: false },
    appParameter: { type: String, value: '' },
    lang: { type: String, value: 'en' },

    text: { type: String, value: '' },
    type: { type: String, value: 'default' },
    size: { type: String, value: 'normal' },
    icon: { type: String, value: '' },
    iconPosition: { type: String, value: 'left' },
    color: { type: String, value: '' },
    block: { type: Boolean, value: false },
    plain: { type: Boolean, value: false },
    round: { type: Boolean, value: false },
    square: { type: Boolean, value: false },
    hairline: { type: Boolean, value: false },
    loading: { type: Boolean, value: false },
    loadingText: { type: String, value: '' },
    loadingType: { type: String, value: 'circular' },
    disabled: { type: Boolean, value: false },
    nativeType: { type: String, value: 'button' },
    customStyle: { type: String, value: '' },
  },
  data: { cls: '', style: '', formType: '' },
  observers: {
    'variant, type, size, plain, block, round, square, hairline, disabled, loading, color, nativeType, customStyle'() {
      this.update()
    },
  },
  // 属性均为默认值时 observers 不会触发，挂载时必须先计算一次（#30）
  lifetimes: {
    attached() {
      this.update()
    },
  },
  methods: {
    ongetphonenumber(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('getphonenumber', event.detail) },
    ongetrealtimephonenumber(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('getrealtimephonenumber', event.detail) },
    ongetuserinfo(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('getuserinfo', event.detail) },
    oncontact(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('contact', event.detail) },
    onchooseavatar(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('chooseavatar', event.detail) },
    onopensetting(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('opensetting', event.detail) },
    onlaunchapp(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('launchapp', event.detail) },
    onerror(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('error', event.detail) },
    onagreeprivacyauthorization(event: WechatMiniprogram.CustomEvent) { this.triggerEvent('agreeprivacyauthorization', event.detail) },

    update() {
      const p = this.properties
      const mods = [
        p.type, p.size, p.variant === 'text' && 'text',
        p.plain && 'plain', p.block && 'block', p.round && !p.square && 'round', p.square && 'square',
        p.hairline && 'hairline', p.disabled && 'disabled', p.loading && 'loading',
      ].filter(Boolean)
      const color = p.variant === 'text' ? `background:transparent;border-color:transparent;color:${p.disabled ? 'var(--shw-text-disabled)' : p.color || `var(--shw-${p.type === 'default' ? 'text-primary' : p.type === 'danger' ? 'error' : p.type})`}` : p.color
        ? p.plain ? `color: ${p.color}; border-color: ${p.color}` : `background: ${p.color}; border-color: ${p.color}; color: var(--shw-text-on-primary)`
        : ''
      this.setData({
        cls: ['shw-button', ...mods.map((m) => `shw-button--${m}`)].join(' '),
        style: [color, p.customStyle].filter(Boolean).join('; '),
        formType: p.nativeType === 'button' ? '' : p.nativeType,
      })
    },
    onTap() {
      if (this.properties.disabled || this.properties.loading) return
      this.triggerEvent('click', { name: this.properties.name })
    },
  },
})
