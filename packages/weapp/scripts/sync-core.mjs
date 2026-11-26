// 微信端运行时无法解析 workspace 包：把 @shwkj/shw-mui-core 源码复制到 src/core（已 gitignore），
// 随 weapp 一起编译进 miniprogram_dist/core。
import { cpSync, rmSync } from 'node:fs'
rmSync('src/core', { recursive: true, force: true })
cpSync('../core/src', 'src/core', { recursive: true })
