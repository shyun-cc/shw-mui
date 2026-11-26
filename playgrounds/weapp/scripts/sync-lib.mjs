// 把 packages/weapp/miniprogram_dist 同步到 playground 的 miniprogram/shw-mui（已 gitignore），
// 供开发者工具直接以绝对路径 /shw-mui/<name>/index 引用组件；无需“构建 npm”。
import { cpSync, existsSync, rmSync } from 'node:fs'

const src = new URL('../../../packages/weapp/miniprogram_dist', import.meta.url)
const dest = new URL('../miniprogram/shw-mui', import.meta.url)
if (!existsSync(src)) throw new Error('packages/weapp/miniprogram_dist 不存在，请先 pnpm --filter @shwkj/shw-mui-weapp build')
rmSync(dest, { recursive: true, force: true })
cpSync(src, dest, { recursive: true })
console.log('组件库已同步到 miniprogram/shw-mui')
