// 为微信 playground 生成主题数据（微信工程不直接依赖 workspace 包）：
//  - generated/theme.wxss：构建时路径（默认主题，app.wxss 引入）
//  - generated/themes.ts：运行时路径（三套演示主题的 style 字符串 + 插槽清单）
// --check：只校验生成物是否最新（CI typecheck 使用）。
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { SLOTS, renderWxss, resolveTheme, toCssText } from '@shwkj/shw-ui-tokens'

// 三套色调 × 浅色/暗黑：橙色为组件库标准外观（默认主题），蓝、绿只改主色，其余沿用标准。
const TONES = { orange: { label: '标准橙', input: {} }, blue: { label: '商务蓝', input: { primary: '#1f5fd6' } }, green: { label: '清新绿', input: { primary: '#1e9e61' } } }
const MODES = { light: '浅色', dark: '暗黑' }
const themes = {}
for (const [tone, t] of Object.entries(TONES)) {
  for (const [mode, modeLabel] of Object.entries(MODES)) {
    const vars = resolveTheme({ ...t.input, overrides: { 'more-menu-icon-color': 'var(--shw-primary)', 'action-sheet-icon-color': 'var(--shw-primary)' } }, mode)
    themes[`${tone}-${mode}`] = { label: `${t.label} · ${modeLabel}`, tone, mode, style: toCssText(vars), vars }
  }
}
const slots = SLOTS.map(({ name, layer, group, usage }) => ({ name, layer, group, usage }))
const header = '// 由 playgrounds/weapp/scripts/gen-theme.mjs 生成，勿手改\n'
const outputs = {
  'miniprogram/generated/theme.wxss': header.replace('//', '/*').replace('\n', ' */\n') + renderWxss({ light: {}, dark: {} }),
  'miniprogram/generated/themes.ts': `${header}export const THEMES: Record<string, { label: string; tone: string; mode: string; style: string; vars: Record<string, string> }> = ${JSON.stringify(themes, null, 2)}\nexport const SLOTS = ${JSON.stringify(slots, null, 2)}\n`,
}
const check = process.argv.includes('--check')
let stale = false
for (const [path, content] of Object.entries(outputs)) {
  const url = new URL(`../${path}`, import.meta.url)
  if (check) {
    if (!existsSync(url) || readFileSync(url, 'utf8') !== content) { console.error(`${path} 不是最新，请运行 pnpm --filter @shwkj/shw-mui-playground-weapp gen`); stale = true }
  } else writeFileSync(url, content)
}
if (stale) process.exit(1)
if (!check) console.log('微信 playground 主题数据已生成')
