# Security and privacy

[简体中文](SECURITY.zh-CN.md)

- Use the local application with fictional data only. The preview uses a simulated owner with write access. Keep both ports on loopback. Never expose it through a tunnel, shared host or reverse proxy.
- The offline HTML runs in memory. The full preview retains SQLite files in `.sites-runtime/local-qa/` and browser preferences in local storage. Hiding totals does not hide editable fields. The full app can request exchange rates and quotes.
- Never commit identity configuration, attachments, logs, screenshots of real data, recovery files or credentials. Do not initialize a public repository from a working directory. Distribute only reviewed archives.
- Remote use requires separate authentication, server-side household permissions, private storage, backup and recovery testing, and secure handling of attachment keys. A local preview is not a production deployment.
- Report problems privately to the maintainer via the repository's private reporting channel when enabled. If unavailable, request a private contact without posting details. Include a version, fictional reproduction and expected result. Never send a real ledger or key.
