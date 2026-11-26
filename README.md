# shw-mui

English | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md)

Mobile UI components with a Vue 3 library for H5 and a native WeChat Mini Program library. The TypeScript core contains logic shared by both implementations.

| Directory | Package |
| --- | --- |
| `packages/core` | `@shwkj/shw-mui-core` |
| `packages/h5` | `@shwkj/shw-mui-h5` |
| `packages/weapp` | `@shwkj/shw-mui-weapp` |

## Develop

Use Node.js 24 and pnpm 11.0.9.

The lockfile pins the shared design tokens to a [public GitHub release](https://github.com/shyun-cc/shw-ui-tokens/releases/tag/v0.33.1).

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm --filter @shwkj/shw-mui-core test:number-keyboard
```

Run the H5 playground with `pnpm --filter @shwkj/shw-mui-playground-h5 dev`. For the Mini Program, run `pnpm --filter @shwkj/shw-mui-playground-weapp dev` and open `playgrounds/weapp` in WeChat DevTools. Use its test AppID option or configure your own AppID if required.

The H5 entry point exports Vue components. Import `@shwkj/shw-mui-h5/style.css` alongside them. For a Mini Program, use the package's native components through `usingComponents`. The playgrounds contain runnable examples and synthetic data.

## Acknowledgments & Licenses

- [Vue 3](https://github.com/vuejs/core) ([MIT](https://github.com/vuejs/core/blob/v3.5.22/LICENSE)) is the H5 runtime dependency. The Mini Program target uses native WeChat components. [Taro](https://github.com/NervJS/taro) ([MIT](https://github.com/NervJS/taro/blob/main/LICENSE)) powered the predecessor to this library, whose component behavior and appearance informed compatibility work.
- [Lucide](https://lucide.dev/) and [Feather](https://feathericons.com/) contributors provided the glyphs in the icon font shipped on both targets. Lucide’s ISC terms and the MIT terms for Feather-derived glyphs are reproduced in the [upstream license text](LICENSES/lucide-static.txt). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the source version, asset paths and package notices.
- [TypeScript](https://github.com/microsoft/TypeScript) (Apache-2.0), [Vite](https://github.com/vitejs/vite) (MIT) and [PostCSS](https://github.com/postcss/postcss) (MIT) are used to build and check the packages.

## License

[MIT](LICENSE).
