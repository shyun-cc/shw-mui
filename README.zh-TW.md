# shw-mui

[English](./README.md) | [简体中文](./README.zh-CN.md) | 繁體中文

移動端 UI 元件庫，包括面向 H5 的 Vue 3 元件和原生微信小程式元件。TypeScript 核心包提供兩端共用的邏輯。

| 目錄 | 套件 |
| --- | --- |
| `packages/core` | `@shwkj/shw-mui-core` |
| `packages/h5` | `@shwkj/shw-mui-h5` |
| `packages/weapp` | `@shwkj/shw-mui-weapp` |

## 開發

使用 Node.js 24 和 pnpm 11.0.9。

鎖定檔將共享設計權杖固定到[公開的 GitHub Release](https://github.com/shyun-cc/shw-ui-tokens/releases/tag/v0.33.1)。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm --filter @shwkj/shw-mui-core test:number-keyboard
```

執行 `pnpm --filter @shwkj/shw-mui-playground-h5 dev` 啟動 H5 演示。要執行小程式，執行 `pnpm --filter @shwkj/shw-mui-playground-weapp dev`，然後在微信開發者工具中開啟 `playgrounds/weapp`。可選擇測試 AppID，也可按需配置自己的 AppID。

H5 入口匯出 Vue 元件，請同時匯入 `@shwkj/shw-mui-h5/style.css`。在小程式中透過 `usingComponents` 引用原生元件。演示專案提供可執行的示例及合成資料。

## 鳴謝與第三方版權

- [Vue 3](https://github.com/vuejs/core)（[MIT](https://github.com/vuejs/core/blob/v3.5.22/LICENSE)）是 H5 的執行階段相依。小程式端使用原生微信元件。[Taro](https://github.com/NervJS/taro)（[MIT](https://github.com/NervJS/taro/blob/main/LICENSE)）為本庫的前身提供支援，其元件行為與外觀為相容性工作提供了參考。
- 兩端隨包散布的圖示字型使用了 [Lucide](https://lucide.dev/) 和 [Feather](https://feathericons.com/) 貢獻者提供的字形。[上游授權條款](LICENSES/lucide-static.txt)保留了 Lucide 的 ISC 條款和源自 Feather 的字形所適用的 MIT 條款。源版本、資源路徑和包內宣告見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- [TypeScript](https://github.com/microsoft/TypeScript)（Apache-2.0）、[Vite](https://github.com/vitejs/vite)（MIT）和 [PostCSS](https://github.com/postcss/postcss)（MIT）用於建置和檢查套件。

## 許可證

[MIT](LICENSE)。
