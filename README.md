# Family Finance

[简体中文](README.zh-CN.md) · **2.0.0** · [MIT](LICENSE) · [Safety](SECURITY.md)

Plan a purchase together, review the receipt, then record what you actually paid. Family Finance keeps household approvals, cash movements and forecasts separate. It never transfers money.

[Demo source](docs/demo.html) · [Local setup and workflows](docs/guide.md) · [Changes](CHANGELOG.md)

[Download the offline demo](https://github.com/xujx1/family-finance/releases/download/v2.0.0/Family-Finance-2.0.0-demo.html) · [Release files](https://github.com/xujx1/family-finance/releases/tag/v2.0.0)

![Offline sample with an approved grocery budget and no spending yet](docs/demo-en.png)

## Try it in a minute

Open **docs/demo.html** in a browser after extracting the ZIP. No account or installation is required. Choose **Show amounts**, enter **36.50** and record the sample payment. The remaining budget falls from $120 to $83.50. Undo restores the original state. All figures are fictional.

## Run the full application

Use Node.js 24 and npm in a fresh directory. The build tools require Node.js 22.19.0 or newer. This release was tested on Node.js 24.

```sh
npm ci
npm run dev:local
```

Visit [127.0.0.1:5173](http://127.0.0.1:5173). The local server uses a simulated owner and SQLite. Use fictional data only. Press Ctrl+C to stop. New sessions start in English. Choose 中文 in the header to save your preference.

| Start with | What to check |
| --- | --- |
| Assets and loans | Who owns each account and how much is available |
| Budget and calendar | Who approved a plan and when it is scheduled |
| Cash flow and reports | What was paid, what recurs and what is forecast |
| Optional ChatGPT workflows | Review drafts and check access before accepting changes |

[Contribute](CONTRIBUTING.md) · [Third-party notices](THIRD_PARTY.md) · [中文安全说明](SECURITY.zh-CN.md)
