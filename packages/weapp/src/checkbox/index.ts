Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    value: Boolean, disabled: Boolean,
    shape: { type: String, value: 'round' },
    indeterminate: Boolean, labelDisabled: Boolean,
    ariaLabel: { type: String, value: '勾选' }, customStyle: String,
  },
  methods: {
    toggle() {
      if (this.properties.disabled) return
      this.triggerEvent('change', !this.properties.value)
    },
    label() { if (!this.properties.labelDisabled) this.toggle() },
  },
})
