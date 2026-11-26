export interface ImagePreviewOptions { urls: string[]; current?: number | string }

export function showImagePreview(options: ImagePreviewOptions): Promise<void> {
  if (!options?.urls?.length) return Promise.reject(new Error('showImagePreview:fail urls is empty'))
  const urls = options.urls
  const index = typeof options.current === 'number' ? options.current : options.current === undefined ? 0 : urls.indexOf(options.current)
  const current = urls[Number.isInteger(index) && index >= 0 && index < urls.length ? index : 0]
  return new Promise((resolve, reject) => {
    try {
      wx.previewImage({ urls, current, success: () => resolve(), fail: (result) => reject(new Error(result.errMsg)) })
    } catch (error) { reject(error) }
  })
}
