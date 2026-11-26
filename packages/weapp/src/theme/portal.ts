export interface PortalTheme { className?: string; style?: string }
export interface PortalThemeState { className: string; style: string }

let current: PortalThemeState = { className: '', style: '' }
const listeners = new Set<() => void>()

export function getPortalTheme(): Readonly<PortalThemeState> { return current }

export function subscribePortalTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** 全部微信 root-portal 弹层共用的主题源；传 null 恢复静态亮色。 */
export function setPortalTheme(theme: PortalTheme | null): void {
  const next = { className: theme?.className?.trim() ?? '', style: theme?.style ?? '' }
  if (next.className === current.className && next.style === current.style) return
  current = next
  for (const listener of listeners) listener()
}
