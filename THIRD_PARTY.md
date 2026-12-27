# Third-party notices

The [project MIT license](LICENSE) applies to original contributions. Preserve the following upstream copyright and permission notices with redistributed copies.

| Source included in this archive | Reference and changes | Copyright and license |
| --- | --- | --- |
| `components/ui/` (61 components), `hooks/use-mobile.ts` and the `cn` helper pattern in `lib/utils.ts` | [shadcn/ui New York v4](https://github.com/shadcn-ui/ui/tree/shadcn%404.17.0/apps/v4/registry/new-york-v4), compared against shadcn@4.17.0. Includes local imports, formatting and variations in chart, progress and sidebar. The tag identifies the comparison source, not an exact import commit. | © 2023 shadcn · [MIT](vendor/shadcn-tailwind-4.13.0.LICENSE.md) |
| `vendor/shadcn-tailwind-4.13.0.css` | [shadcn 4.13.0](https://www.npmjs.com/package/shadcn/v/4.13.0), unchanged dist/tailwind.css | © 2023 shadcn · [MIT](vendor/shadcn-tailwind-4.13.0.LICENSE.md) |
| `scripts/vite/sites-vite-plugin.ts` | [@openai/sites-vite-plugin 0.2.0](https://www.npmjs.com/package/@openai/sites-vite-plugin/v/0.2.0), TypeScript adaptation for local builds and simulated sign-in | © 2026 OpenAI · [MIT](scripts/vite/sites-vite-plugin.LICENSE) |
| `public/favicon.svg` and Sites project scaffolding | [OpenAI Sites Vinext template](https://github.com/openai/sites/tree/main/packages/create-sites/templates/vinext). The icon is unchanged. Project configuration was adapted for local execution. | © 2026 OpenAI · [MIT](scripts/vite/sites-vite-plugin.LICENSE) |

[File hashes](distribution/files.json) identify the shipped copies. The [lockfile](package-lock.json) records dependency versions, license expressions and integrity values. This source archive excludes installed packages and compiled bundles. Check the actual contents and applicable terms before redistributing any generated bundle, native library or service image. No market data rights are granted.

## 第三方材料

原创部分采用 MIT。上表保留了组件、移动端钩子、样式、工具函数、插件、模板和图标的来源、修改情况和许可。组件按 4.17.0 标签比对，样式来自 4.13.0，两者的 MIT 正文相同。随源码再分发时请保留相应声明。分发编译产物、原生库或镜像前，需按实际所含依赖另行核对许可。此包不含行情授权。
