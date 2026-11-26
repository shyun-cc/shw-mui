// 三个发布包统一版本号工具。
//   node tools/version.mjs check [vX.Y.Z]   校验三包版本一致（给出 tag 时还须与 tag 相等）
//   node tools/version.mjs set X.Y.Z        把三包版本写为 X.Y.Z
import { readFileSync, writeFileSync } from 'node:fs'

const PACKAGES = ['packages/core', 'packages/h5', 'packages/weapp']
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/

const read = (dir) => JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'))
const [cmd, arg] = process.argv.slice(2)

if (cmd === 'set') {
  if (!SEMVER.test(arg ?? '')) throw new Error(`非法版本号：${arg}`)
  for (const dir of PACKAGES) {
    const pkg = read(dir)
    pkg.version = arg
    writeFileSync(`${dir}/package.json`, `${JSON.stringify(pkg, null, 2)}\n`)
  }
  console.log(`三包版本已设为 ${arg}`)
} else if (cmd === 'check') {
  const versions = PACKAGES.map((dir) => `${read(dir).name}@${read(dir).version}`)
  const unique = new Set(PACKAGES.map((dir) => read(dir).version))
  if (unique.size !== 1) {
    console.error(`三包版本不一致：\n  ${versions.join('\n  ')}`)
    process.exit(1)
  }
  const [version] = unique
  if (arg && arg.replace(/^v/, '') !== version) {
    console.error(`tag ${arg} 与包版本 ${version} 不一致`)
    process.exit(1)
  }
  console.log(`版本一致：${version}`)
} else {
  console.error('用法：node tools/version.mjs check [vX.Y.Z] | set X.Y.Z')
  process.exit(2)
}
