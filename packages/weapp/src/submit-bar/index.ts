Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    text: { type: String, value: '' },
    loading: { type: Boolean, value: false },
    loadingText: { type: String, value: '提交中…' },
    disabled: { type: Boolean, value: false },
    type: { type: String, value: 'primary' },
    useSlot: { type: Boolean, value: false },
    buttonIcon: String,
    safeAreaInsetBottom: { type: Boolean, value: true },
    customStyle: String,
  },
  methods: { onClick() { if (!this.properties.disabled && !this.properties.loading) this.triggerEvent('click') } },
})
