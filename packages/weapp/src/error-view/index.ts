Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  properties: { icon: { type: String, value: 'fail' }, image: String, title: String, subDescription: String, size: { type: String, value: 'normal' }, description: String, showRetry: { type: Boolean, value: true }, message: { type: String, value: '加载失败' }, retryText: { type: String, value: '重新加载' } },
  data: { imageFailed: false },
  observers: { image() { this.setData({ imageFailed: false }) } },
  methods: { imageError() { this.setData({ imageFailed: true }) }, onRetry() { this.triggerEvent('retry') } },
})
