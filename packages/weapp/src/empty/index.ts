Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  properties: { icon: { type: String, value: 'info' }, image: String, title: String, subDescription: String, size: { type: String, value: 'normal' }, description: { type: String, value: '暂无数据' } },
  data: { imageFailed: false },
  observers: { image() { this.setData({ imageFailed: false }) } },
  methods: { imageError() { this.setData({ imageFailed: true }) }, onRetry() { this.triggerEvent('retry') } },
})
