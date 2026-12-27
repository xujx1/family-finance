# 家庭财务中心

[English](README.md) · **2.0.0** · [MIT](LICENSE) · [安全说明](SECURITY.zh-CN.md)

一家人先商量预算，收到收据后再记实付。账本分开显示已批计划、实际收支和未来预测。应用不会操作银行账户或发起转账。

[演示源码](docs/demo.html) · [本机启动与工作流](docs/guide.zh-CN.md) · [版本说明](CHANGELOG.md)

[下载离线演示](https://github.com/xujx1/family-finance/releases/download/v2.0.0/Family-Finance-2.0.0-demo.html) · [正式版附件](https://github.com/xujx1/family-finance/releases/tag/v2.0.0)

![虚构采购入账后，剩余预算为 83.50 美元](docs/demo-zh.png)

## 一分钟试用

解压后用浏览器打开 **docs/demo.html**，点右上角“中文”，再点“显示金额”。输入 **36.50** 并记入示例账本，剩余预算从 120 美元变为 83.50 美元。点“撤销入账”即可恢复。无需账号、安装或联网，所有数字均为虚构示例。

## 启动完整应用

在新的解压目录中使用 Node.js 24 和 npm。构建工具要求 Node.js 22.19.0 或更高版本，本版在 Node.js 24 上验证。

```sh
npm ci
npm run dev:local
```

打开 [127.0.0.1:5173](http://127.0.0.1:5173)。本机使用模拟管理员和独立 SQLite，限虚构数据体验。首次打开为英文，顶栏可以切换到中文并保存偏好。按 Ctrl+C 停止。

| 功能 | 可以核对的内容 |
| --- | --- |
| 资产和负债 | 每笔资产的归属、可用金额与受限资金 |
| 预算和日历 | 家庭成员的审批意见、计划日期和执行状态 |
| 现金流水和报告 | 实际收支、周期收支与未来预测 |
| 可选 ChatGPT 工作流 | 查看连接权限，在接受草稿前核对来源、金额和账户 |

[参与贡献](CONTRIBUTING.md) · [第三方声明](THIRD_PARTY.md)
