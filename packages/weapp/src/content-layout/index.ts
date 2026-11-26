Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    bodyScrollY: { type: Boolean, value: true },
    lowerThreshold: { type: Number, value: 50 },
    useHeaderSlot: { type: Boolean, value: false },
    useFooterSlot: { type: Boolean, value: false },
  },
  methods: { onLower() { this.triggerEvent('scrolltolower') } },
})
