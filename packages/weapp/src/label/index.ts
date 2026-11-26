Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: { required: { type: Boolean, value: false }, requiredPosition: { type: String, value: 'after' }, colon: { type: Boolean, value: false } },
})
