/// <reference lib="dom.iterable" />
import { createIconFontRegistry, type IconFontOptions } from '@shwkj/shw-mui-core'
export const iconFontRegistry = createIconFontRegistry()
export async function registerIconFont(options: IconFontOptions): Promise<void> {
  iconFontRegistry.validate(options)
  if (options.url) {
    const face = new FontFace(options.family, `url("${options.url}")`)
    await face.load()
    document.fonts.add(face)
  }
  iconFontRegistry.register(options)
}
export type { IconFontOptions } from '@shwkj/shw-mui-core'

const warned = new Set<string>()
export function warnUnknownIcon(name: string) {
  if (name && !warned.has(name)) { warned.add(name); console.warn(`[shw-mui] Unknown icon: ${name}`) }
}
