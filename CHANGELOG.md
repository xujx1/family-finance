# Family Finance 2.0.0

**English** · **简体中文见下方**

Plan a household purchase, review the receipt and record the actual payment. An approved budget stays separate from the ledger until someone records a payment. Family Finance never connects to a bank or moves money.

### Try it offline

Download **Family-Finance-2.0.0-demo.html** and open it in a browser. Choose **Show amounts**, enter **36.50** and record the payment. The remaining grocery budget changes from $120 to $83.50. Undo restores the original amount. Refresh to reset. The example runs in memory with fictional data.

### Run the source

Download **Family-Finance-2.0.0-source.zip** and **SHA256SUMS**. Compare the ZIP's SHA-256 with the matching line, then extract it in a new directory. Use Node.js 24 and npm.

```sh
npm ci
npm run dev:local
```

Open http://127.0.0.1:5173. The local app supports household approvals, budgets, loans, reconciliation, forecasts and optional MCP workflows. New sessions open in English. Choose 中文 to save a language preference.

**Use fictional records only.** The local preview gives a simulated owner write access and stores SQLite data on this computer. Keep both ports on loopback. The app can request quotes and exchange rates. No hosted service or production sign-in is included.

### 家庭财务中心 2.0.0

家庭成员可以讨论预算、核对收据并记录实付。计划获批后不会自动记账。应用不连接银行，也不发起转账。

- **离线试用**　下载并打开 **Family-Finance-2.0.0-demo.html**，切换到中文，显示金额，输入 **36.50** 并记入示例账本。采购预算将从 120 美元降至 83.50 美元。可撤销入账，刷新后重置。
- **本机运行**　下载 **Family-Finance-2.0.0-source.zip**，对照 **SHA256SUMS** 校验后解压到新目录。使用 Node.js 24，执行上方两条命令。完整应用提供审批、预算、贷款、余额核对、现金流预测和可选 MCP 工作流。
- **隐私提示**　本机预览模拟有写权限的管理员，会在本机保存 SQLite 数据，可能请求行情和汇率。仅使用虚构数据，勿向公网开放端口。本次发行不提供托管站点或生产登录。

Original contributions are available under MIT. See LICENSE and THIRD_PARTY.md for attribution. 原创代码采用 MIT，第三方材料保留各自许可。
