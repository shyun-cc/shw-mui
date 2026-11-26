import { reactive } from 'vue'
import { resolveTheme, type Mode, type ThemeInput } from '@shwkj/shw-ui-tokens'

// 三套色调 × 浅色/暗黑，与 playgrounds/weapp/scripts/gen-theme.mjs 一致：橙色为组件库标准外观，蓝、绿只改主色。
export const TONES: Record<string, { label: string; input: ThemeInput }> = {
  orange: { label: '标准橙', input: {} },
  blue: { label: '商务蓝', input: { primary: '#1f5fd6' } },
  green: { label: '清新绿', input: { primary: '#1e9e61' } },
}
export const MODES: Record<string, string> = { light: '浅色', dark: '暗黑' }

const STORAGE_KEY = 'pg-theme'

export const theme = reactive({ tone: 'orange', mode: 'light' })

/** 运行时换肤：把完整插槽写到 :root（弹层挂在 body 下，同样继承）。 */
export function setTheme(tone: string, mode: string) {
  if (!TONES[tone] || !MODES[mode]) return
  theme.tone = tone
  theme.mode = mode
  const vars = resolveTheme({ ...TONES[tone].input, overrides: { 'more-menu-icon-color': 'var(--shw-primary)', 'action-sheet-icon-color': 'var(--shw-primary)' } }, mode as Mode)
  const root = document.documentElement
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(`--shw-${k}`, v)
  root.dataset.theme = mode
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ tone, mode })) } catch { /* 演示用，存储失败不影响切换 */ }
}

export function initTheme() {
  let saved: { tone?: string; mode?: string } = {}
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {} } catch { /* 忽略 */ }
  setTheme(saved.tone ?? 'orange', saved.mode ?? 'light')
}
