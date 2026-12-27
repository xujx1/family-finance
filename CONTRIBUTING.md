# Contributing / 参与贡献

Use Node.js 24, npm and Python 3.9+. Work with fictional records and test each change against the original failing case. Describe the expected and actual behavior, permission boundary and rollback in your change summary. Use [private reporting](SECURITY.md) for security issues.

```sh
npm ci
npm run typecheck
npm run build
npm test
```

For browser checks install Chrome and Playwright Core separately. On macOS or Linux, from the source root:

```sh
npm install --prefix work/browser --no-save playwright-core@1.65.2
PLAYWRIGHT_CORE="$PWD/work/browser/node_modules/playwright-core" npm run test:browser
```

Use free loopback ports 5537 and 5538. The checks use a temporary simulated database. The source distribution contains the release browser suite and the application's Node tests. Historical development harnesses and production credentials are excluded.

## Review and reproduce

The inventory test intentionally reports changed bytes. Review each changed file, update its SHA-256 entry in [distribution/files.json](distribution/files.json), then rerun all tests. Use an independent review before adding any new path. The inventory cannot include itself. Do not regenerate it by recursively adding the working directory.

Set a stable version in the manifest and lockfile. Run `npm run release:local` to build in candidates/. It replaces the named local outputs. Verify SHA256SUMS and extract into a fresh directory. Compare two builds with the same Python and zlib versions. Only scripts/release.py builds this release. The older generic export-source.py has different filtering and is unsuitable for publication. Do not distribute a development checkout or local runtime state.

## 中文

请用虚构数据复现问题，先加失败用例再修复。按上面的命令做类型检查、真实构建、完整测试与浏览器验证。改动后需逐项核对清单和摘要，新增文件先做独立审查。只用 `npm run release:local` 导出本机发行包。不要上传开发目录或使用旧导出脚本发布。安全问题请参考[私密报告说明](SECURITY.zh-CN.md)。
