import { createApp, h, reactive } from 'vue'
import ImagePreviewHost from './ImagePreviewHost.vue'

export interface ImagePreviewOptions { urls: string[]; current?: number | string }

let host: { show: boolean; urls: string[]; current: number } | null = null

function currentIndex(urls: string[], current: number | string | undefined) {
  const index = typeof current === 'number' ? current : current === undefined ? 0 : urls.indexOf(current)
  return Number.isInteger(index) && index >= 0 && index < urls.length ? index : 0
}

export function showImagePreview(options: ImagePreviewOptions): Promise<void> {
  if (!options?.urls?.length) return Promise.reject(new Error('showImagePreview:fail urls is empty'))
  if (!host) {
    const state = reactive({ show: false, urls: [] as string[], current: 0 })
    host = state
    const el = document.createElement('div')
    el.className = 'shw-image-preview-root'
    document.body.appendChild(el)
    createApp({ render: () => h(ImagePreviewHost, {
      show: state.show, urls: state.urls, current: state.current,
      onChange: (index: number) => { state.current = index },
      onClose: () => { state.show = false },
    }) }).mount(el)
  }
  host.urls = [...options.urls]
  host.current = currentIndex(host.urls, options.current)
  host.show = true
  return Promise.resolve()
}
