import { computed, ref } from 'vue'
import { setNavigator } from '@shwkj/shw-mui-h5'

// 极简 hash 路由：#/、#/list、#/detail?id=3、#/edit、#/edit?id=3。
// history.state.idx 记录应用内栈深度，Layout 返回按钮据此决定返回上一页还是回到 backFallbackUrl。

const current = ref(read())

function read() { return location.hash.replace(/^#/, '') || '/' }
function depth(): number { return (history.state as { idx?: number } | null)?.idx ?? 0 }

export const route = computed(() => {
  const [path, search = ''] = current.value.split('?')
  return { full: current.value, path: path || '/', query: Object.fromEntries(new URLSearchParams(search)) as Record<string, string> }
})

/** 进入新页面（对应微信 navigateTo） */
export function navigateTo(path: string) {
  history.pushState({ idx: depth() + 1 }, '', `#${path}`)
  current.value = read()
}

/** 替换为目标页并清空应用内栈深度（对应微信 reLaunch） */
function reLaunch(url: string) {
  history.replaceState({ idx: 0 }, '', url.startsWith('#') ? url : `#${url}`)
  current.value = read()
}

export function initRouter() {
  if (history.state?.idx === undefined) history.replaceState({ idx: 0 }, '', location.href)
  window.addEventListener('popstate', () => { current.value = read() })
  window.addEventListener('hashchange', () => { current.value = read() })
  setNavigator({ canGoBack: () => depth() > 0, back: () => history.back(), reLaunch })
}
