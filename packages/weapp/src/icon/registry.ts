import { createIconFontRegistry, type IconFontOptions } from '../core/index'
export const iconFontRegistry = createIconFontRegistry()
export async function registerIconFont(options: IconFontOptions): Promise<void> {
  iconFontRegistry.validate(options)
  if (options.url) await new Promise<void>((resolve, reject) => {
    wx.loadFontFace({ global: true, family: options.family, source: `url("${options.url}")`, scopes: ['webview', 'native'], success: () => resolve(), fail: reject })
  })
  iconFontRegistry.register(options)
}
export type { IconFontOptions } from '../core/index'
