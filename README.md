# shw-mui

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

## License

[MIT](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the bundled icon font.
