import type { FeedbackController } from '../core/index'

/** 页面 id → 宿主控制器。宿主挂载时登记、卸载时移除（见 feedback-host）。 */
const hosts = new Map<string, FeedbackController>()

export function registerHost(pageId: string, c: FeedbackController) {
  hosts.set(pageId, c)
}
export function unregisterHost(pageId: string, c: FeedbackController) {
  if (hosts.get(pageId) === c) hosts.delete(pageId)
}
export function currentHost(): FeedbackController {
  const pages = getCurrentPages()
  const page = pages[pages.length - 1] as unknown as { getPageId?: () => string } | undefined
  const c = page?.getPageId ? hosts.get(page.getPageId()) : undefined
  if (!c) {
    throw new Error('[shw-mui] 当前页面没有提示宿主：请使用 <shw-layout>，或在页面中放置 <shw-feedback-host />')
  }
  return c
}
