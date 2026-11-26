# shw-mui

简体中文 | [English](./README.en.md) | [繁體中文](./README.zh-TW.md)

移动端 UI 组件库，包括面向 H5 的 Vue 3 组件和原生微信小程序组件。TypeScript 核心包提供两端共用的逻辑。

| 目录 | 软件包 |
| --- | --- |
| `packages/core` | `@shwkj/shw-mui-core` |
| `packages/h5` | `@shwkj/shw-mui-h5` |
| `packages/weapp` | `@shwkj/shw-mui-weapp` |

## 开发

使用 Node.js 24 和 pnpm 11.0.9。

锁文件将共享设计令牌固定到[公开的 GitHub Release](https://github.com/shyun-cc/shw-ui-tokens/releases/tag/v0.33.1)。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm --filter @shwkj/shw-mui-core test:number-keyboard
```

运行 `pnpm --filter @shwkj/shw-mui-playground-h5 dev` 启动 H5 演示。要运行小程序，执行 `pnpm --filter @shwkj/shw-mui-playground-weapp dev`，然后在微信开发者工具中打开 `playgrounds/weapp`。可选择测试 AppID，也可按需配置自己的 AppID。

H5 入口导出 Vue 组件，请同时导入 `@shwkj/shw-mui-h5/style.css`。在小程序中通过 `usingComponents` 引用原生组件。演示项目提供可运行的示例及合成数据。

## 鸣谢与第三方版权

- [Vue 3](https://github.com/vuejs/core)（[MIT](https://github.com/vuejs/core/blob/v3.5.22/LICENSE)）是 H5 的运行时依赖。小程序端使用原生微信组件。[Taro](https://github.com/NervJS/taro)（[MIT](https://github.com/NervJS/taro/blob/main/LICENSE)）为本库的前身提供支持，其组件行为与外观为兼容性工作提供了参考。
- 两端随包分发的图标字体使用了 [Lucide](https://lucide.dev/) 和 [Feather](https://feathericons.com/) 贡献者提供的字形。[上游许可文本](LICENSES/lucide-static.txt)保留了 Lucide 的 ISC 条款和源自 Feather 的字形所适用的 MIT 条款。源版本、资源路径和包内声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- [TypeScript](https://github.com/microsoft/TypeScript)（Apache-2.0）、[Vite](https://github.com/vitejs/vite)（MIT）和 [PostCSS](https://github.com/postcss/postcss)（MIT）用于构建和检查软件包。

## 许可证

[MIT](LICENSE)。
