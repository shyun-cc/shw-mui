Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  properties: { message: { type: String, value: '无访问权限' } },
  methods: { onRetry() { this.triggerEvent('retry') } },
})
