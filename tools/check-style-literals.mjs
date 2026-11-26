// 样式字面量检查（组件库文档 shw-ui-tokens-theming）：
// 组件样式只能引用视觉插槽 var(--shw-*)，禁止写死颜色与尺寸。
//   node tools/check-style-literals.mjs <目录...>
// 检查 .css / .wxss 文件与 .vue 的 <style> 块。允许：0、1px（细线）、百分比、vh/vw（视口比例属布局而非主题）、无单位数值、var() 引用。
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const RULES = [
  [/#[0-9a-fA-F]{3,8}\b/, '颜色字面量（#hex）'],
  [/\b(rgba?|hsla?|oklch|lab|lch|color-mix)\(/, '颜色函数字面量'],
  [/(?<![\w-])(?!1px\b)(?!0px\b)\d*\.?\d+(px|rpx|em|rem)\b/, '尺寸字面量（仅允许 0 与 1px 细线）'],
  [/:\s*(white|black|red|blue|green|gray|grey|orange|yellow|purple|pink)\b/, '命名颜色'],
]

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* files(p)
    else if (/\.(css|wxss|vue)$/.test(name)) yield p
  }
}

function styleText(path) {
  const text = readFileSync(path, 'utf8')
  if (!path.endsWith('.vue')) return [{ text, offset: 0 }]
  return [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({
    text: m[1],
    offset: text.slice(0, m.index + m[0].indexOf(m[1])).split('\n').length - 1,
  }))
}

const problems = []
for (const dir of process.argv.slice(2)) {
  for (const path of files(dir)) {
    for (const { text, offset } of styleText(path)) {
      text.split('\n').forEach((raw, i) => {
        const line = raw.replace(/\/\*.*?\*\//g, '')
        if (!line.includes(':') || /^\s*@/.test(line)) return
        const value = line.slice(line.indexOf(':') + 1)
        for (const [re, label] of RULES) {
          if (re.test(value)) problems.push(`${relative(process.cwd(), path)}:${offset + i + 1}  ${label}：${raw.trim()}`)
        }
      })
    }
  }
}
if (problems.length) {
  console.error(`样式字面量检查失败（${problems.length} 处），请改用 var(--shw-*) 插槽：\n${problems.join('\n')}`)
  process.exit(1)
}
console.log('样式字面量检查通过')
