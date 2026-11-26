import { getImageDefaults, subscribeImageDefaults } from '../core/index'
import { showImagePreview } from '../image-preview/api'
import { addUnit } from '../common/unit'
interface Private { unsubscribe?: () => void; lastSrc?: string }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { src: String, mode: { type: String, value: 'aspectFill' }, width: { type: null, value: '100%' }, height: { type: null, value: 'calc(var(--shw-control-height-lg) * 3)' }, radius: { type: null, value: 0 }, lazy: Boolean, showLoading: { type: Boolean, value: true }, showError: { type: Boolean, value: true }, loadingSrc: String, errorSrc: String, preview: Boolean },
 data: { phase: 'loading', fallbackFailed: false, loadingFailed: false, defaults: getImageDefaults(), style: '' },
 observers: { src() {
  const self = this as unknown as Private
  const src = this.properties.src
  if (self.lastSrc === src) return
  self.lastSrc = src
  this.setData({ phase: src ? 'loading' : 'error', fallbackFailed: false, loadingFailed: false })
 }, 'width, height, radius'() { this.updateStyle() }, 'errorSrc, loadingSrc'() { this.setData({ fallbackFailed: false, loadingFailed: false }) } },
 lifetimes: {
  attached() { (this as unknown as Private).lastSrc = this.properties.src; this.updateStyle(); this.setData({ defaults: getImageDefaults(), phase: this.properties.src ? 'loading' : 'error' }); (this as unknown as Private).unsubscribe = subscribeImageDefaults(() => this.setData({ defaults: getImageDefaults(), fallbackFailed: false, loadingFailed: false })) },
  detached() { (this as unknown as Private).unsubscribe?.() },
 },
 methods: {
  updateStyle() { this.setData({ style: `width:${addUnit(this.properties.width)};height:${addUnit(this.properties.height)};border-radius:${addUnit(this.properties.radius)}` }) },
  loaded(event: WechatMiniprogram.CustomEvent<{ width: number; height: number }>) { this.setData({ phase: 'loaded' }); this.triggerEvent('load', event.detail) },
  failed(event: WechatMiniprogram.CustomEvent<{ errMsg: string }>) { this.setData({ phase: 'error' }); this.triggerEvent('error', { message: event.detail.errMsg || '图片加载失败' }) },
  fallbackError() { this.setData({ fallbackFailed: true }) }, loadingError() { this.setData({ loadingFailed: true }) },
  async click() { this.triggerEvent('click'); if (this.properties.preview && this.data.phase === 'loaded') { try { await showImagePreview({ urls: [this.properties.src] }) } catch (error) { this.triggerEvent('error', { message: (error as Error).message }) } } },
 },
})
