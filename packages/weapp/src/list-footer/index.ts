Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: {
  status: { type: String, value: 'more' }, loadingText: { type: String, value: '加载中…' }, finishedText: { type: String, value: '没有更多了' },
  errorText: { type: String, value: '加载失败，点击重试' }, moreText: { type: String, value: '点击加载更多' }, clickable: { type: Boolean, value: true }, divider: Boolean, customContent: Boolean,
 },
 methods: { load() { if (this.properties.clickable && (this.properties.status === 'more' || this.properties.status === 'error')) this.triggerEvent('load') } },
})
