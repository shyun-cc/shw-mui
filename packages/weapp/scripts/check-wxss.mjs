// Conservative build guard, not a substitute for WeChat upload/device validation.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* files(path)
    else if (entry.name.endsWith('.wxss')) yield path
  }
}

const problems = []
let count = 0
for (const dir of process.argv.slice(2)) {
  for (const path of files(dir)) {
    count++
    try {
      const root = postcss.parse(readFileSync(path, 'utf8'), { from: path })
      root.walkRules((rule) => {
        // Keyframe steps (from/to/percentages) are not element selectors.
        if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return
        selectorParser((selectors) => selectors.walk((node) => {
          if (['universal', 'nesting'].includes(node.type)) {
            problems.push(`${relative(process.cwd(), path)}:${rule.source.start.line} unsupported WXSS selector: ${node.toString()} in ${rule.selector}`)
          }
        })).processSync(rule.selector)
        if (rule.parent.type === 'rule') {
          problems.push(`${relative(process.cwd(), path)}:${rule.source.start.line} CSS nesting is not allowed in WXSS`)
        }
      })
      root.walkAtRules((rule) => {
        if (['use', 'forward', 'mixin', 'include', 'extend'].includes(rule.name.toLowerCase())) {
          problems.push(`${relative(process.cwd(), path)}:${rule.source.start.line} uncompiled preprocessor directive @${rule.name}`)
        }
      })
    } catch (error) {
      problems.push(error.message)
    }
  }
}
if (!count) problems.push('No WXSS files found; pass a source or output directory')
if (problems.length) {
  console.error(`WXSS compatibility check failed:\n${problems.join('\n')}`)
  process.exit(1)
}
console.log(`WXSS compatibility check passed (${count} files)`)
