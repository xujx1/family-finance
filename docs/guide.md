# Local guide

[中文](guide.zh-CN.md) · [Home](../README.md) · [Security](../SECURITY.md)

## Verify and start

In the folder containing the release files, compare SHA256SUMS with a copy from a trusted source. Run `shasum -a 256 -c SHA256SUMS` on macOS or `sha256sum -c SHA256SUMS` on Linux. Checksums detect changes but do not authenticate the author. Extract the source ZIP into a new directory. Its root contains package.json.

1. Use Node.js 24 and npm. Run `npm ci` in the extracted directory. The first install needs registry access or a populated npm cache. Avoid global installs.
2. Run `npm run dev:local`. Visit [the local preview](http://127.0.0.1:5173) after the UI and API are ready. If a port is busy, stop the preview and run `LOCAL_UI_PORT=5183 LOCAL_API_PORT=5184 npm run dev:local` in a POSIX shell. Open port 5183.
3. The local preview uses a simulated owner. It reopens the most recent simulated database. To isolate a session, set `LOCAL_QA_DATABASE=qa-example.sqlite` before starting and use a different name for each exercise. Stop with Ctrl+C. To reset, remove only your disposable test database after shutdown and clear site storage for this local origin.

## Explore

Start with a fictional account. Choose an owner, currency and statement date. Check whether a receipt is already reflected in the opening balance. Never post the same amount twice. Approval puts a plan on the calendar. Record the actual payment separately. Use reports to distinguish recorded and scheduled events. Display currency does not rewrite the underlying ledger.

The [offline exercise](demo.html) uses a single bounded payment and allows undo. It has no access to the full application. Refreshing clears all its entries.

## Optional workflows

The repository includes [onboarding](skills/family-finance-onboarding/SKILL.md), [spending](skills/family-finance-consumption/SKILL.md), [images](skills/family-finance-images/SKILL.md), [investments](skills/family-finance-investment/SKILL.md), [approvals](skills/family-finance-approvals/SKILL.md), [recurring entries](skills/family-finance-recurring/SKILL.md) and [monthly review](skills/family-finance-monthly/SKILL.md).

To prepare a local plugin directory for your own authenticated service, set FINANCE_MCP_URL to a verified HTTPS endpoint with no credentials, then run `npm run plugin:pack -- --mcp-url "$FINANCE_MCP_URL" --output work/plugin`. Use an empty output directory. This only generates files. Install through a compatible local client and complete its authorization separately. In a fresh session verify get_connection_status before reading household data. If the tool is missing, check installation and account authorization. Do not enter keys into chat. Review drafts in the app. A balance correction requires a separate preview and explicit confirmation, and should be repeated only after checking the current balance.

## Configuration reference

The [empty settings reference](../examples/runtime-config.json) lists the names used for private hosting. It is documentation only. Local preview does not require these values. Keep this file empty. Use your own private configuration and secret storage for any hosted service.
