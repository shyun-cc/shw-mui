export interface IconFontOptions { family: string; prefix: string; names: readonly string[]; url?: string }
export interface IconFont { family: string; prefix: string; names: readonly string[] }
/** 只保存语义名映射；字体加载由各端处理，不生成或修改业务码点。 */
export function createIconFontRegistry() {
  const fonts = new Map<string, IconFont>()
  const listeners = new Set<() => void>()
  return {
    validate(options: IconFontOptions) {
      if (!Array.isArray(options.names) || ![options.family, options.prefix, ...options.names].every(v => /^[a-zA-Z0-9_-]+$/.test(v)) || !options.names.length) throw new Error('Invalid icon font family, prefix or names')
      if (options.url && !/^https?:\/\/[^\s"'()]+$/.test(options.url)) throw new Error('Icon font URL must be HTTP(S)')
    },
    register(options: IconFontOptions) {
      const key = `${options.family}:${options.prefix}`
      fonts.delete(key)
      fonts.set(key, { family: options.family, prefix: options.prefix, names: [...options.names] })
      listeners.forEach(fn => fn())
    },
    resolve(name: string) { return [...fonts.values()].reverse().find(font => font.names.includes(name)) },
    subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } },
  }
}
