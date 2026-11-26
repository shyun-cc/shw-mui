import { THEMES } from './generated/themes'
const { setPortalTheme } = require('./shw-mui/theme/index') as { setPortalTheme(theme: { className?: string; style?: string } | null): void }

export interface PlaygroundApp {
  globalData: { tone: string; mode: string }
  themeKey(): string
  themeStyle(): string
  setTheme(tone: string, mode: string): void
}

const STORAGE_KEY = 'pg-theme'

App<PlaygroundApp>({
  globalData: { tone: 'orange', mode: 'light' },
  themeKey() { return `${this.globalData.tone}-${this.globalData.mode}` },
  themeStyle() { return THEMES[this.themeKey()].style },
  /** 页面变量经 page-meta 下发；弹层在 root-portal 内，同一份变量经 setPortalTheme 下发 */
  setTheme(tone: string, mode: string) {
    if (!THEMES[`${tone}-${mode}`]) return
    this.globalData = { tone, mode }
    setPortalTheme({ style: this.themeStyle() })
    try { wx.setStorageSync(STORAGE_KEY, { tone, mode }) } catch { /* 演示用，存储失败不影响切换 */ }
  },
  onLaunch() {
    let saved: { tone?: string; mode?: string } = {}
    try { saved = wx.getStorageSync(STORAGE_KEY) || {} } catch { /* 忽略 */ }
    this.setTheme(saved.tone ?? 'orange', saved.mode ?? 'light')
  },
})
