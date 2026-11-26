// 编译 TS 并复制 wxml/wxss/json 到 miniprogram_dist（微信 npm 构建目录）。
import { execFileSync } from 'node:child_process'
import { cpSync, rmSync } from 'node:fs'

rmSync('miniprogram_dist', { recursive: true, force: true })
execFileSync('tsc', ['-p', 'tsconfig.json'], { stdio: 'inherit', shell: process.platform === 'win32' })
cpSync('src', 'miniprogram_dist', {
  recursive: true,
  filter: (p) => !p.endsWith('.ts'),
})
