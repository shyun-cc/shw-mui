# Third-Party Notices

## Lucide and Feather icon glyphs

The built-in icon font is a subset of the WOFF2 font in [lucide-static 1.81.0](https://www.npmjs.com/package/lucide-static/v/1.81.0). The original font has SHA-256 `9948cf15ef87752138d24945208813a40f0e0d6cee86303e8350cc1310679887`. The subset retains the codepoints listed in [tools/icon-codepoints.json](tools/icon-codepoints.json) and uses no ligatures.

| Target | Bundled asset | Copyright and license shipped with the npm package |
| --- | --- | --- |
| H5 | `packages/h5/src/components/icon/lucide.woff2` | [packages/h5/LICENSE-lucide](packages/h5/LICENSE-lucide) |
| WeChat Mini Program | The same WOFF2 subset embedded as a data URI in `packages/weapp/src/icon/iconfont.wxss` | [packages/weapp/LICENSE-lucide](packages/weapp/LICENSE-lucide) |

The [original license text](LICENSES/lucide-static.txt) retains the ISC notice for Lucide Icons and Contributors and the MIT notice for the Feather-derived glyphs, Copyright (c) 2013-present Cole Bemis. Keep this text with redistributed copies of the font, including copies embedded in CSS or WXSS.
