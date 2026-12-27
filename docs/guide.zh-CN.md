# 本机使用指南

[English](guide.md) · [首页](../README.zh-CN.md) · [安全说明](../SECURITY.zh-CN.md)

## 校验与启动

先从可信渠道核对 SHA256SUMS。在发行文件所在目录运行 `shasum -a 256 -c SHA256SUMS`，Linux 可用 `sha256sum -c SHA256SUMS`。校验值只能发现文件变化，不能验证作者身份。将源码包解压到新目录，进入有 package.json 的目录。

1. 准备 Node.js 24 和 npm。运行 `npm ci`，首次安装需要访问依赖仓库或已有完整缓存。
2. 运行 `npm run dev:local`，等界面与接口都启动后访问[本机预览](http://127.0.0.1:5173)。默认端口为 5173 和 5174。若已被占用，先停止本次预览，再在 macOS 或 Linux 终端运行 `LOCAL_UI_PORT=5183 LOCAL_API_PORT=5184 npm run dev:local`，浏览器改用 5183。
3. 默认复用上一次模拟数据库。要独立练习，可运行 `LOCAL_QA_DATABASE=qa-example.sqlite npm run dev:local`，每次使用不同的文件名。按 Ctrl+C 停止服务。需要重置时，只清理 .sites-runtime/local-qa 中为本次练习创建的数据库，并清除对应本机站点的浏览器存储。

## 从账户到月报

建立虚构账户，选好归属、币种和余额日期。先核对收据是否已经包含在期初余额中，避免重复入账。计划审批通过后进入日历，实际付款另行记录。打开月报，分别查看已发生和预计金额。切换显示币种不改原账本。

[离线练习](demo.html) 仅模拟一笔预算内付款，允许撤销，刷新即清空。它不访问完整应用。

## 可选工作流

随包附带[建档](skills/family-finance-onboarding/SKILL.md)、[消费](skills/family-finance-consumption/SKILL.md)、[图片](skills/family-finance-images/SKILL.md)、[投资](skills/family-finance-investment/SKILL.md)、[审批](skills/family-finance-approvals/SKILL.md)、[周期收支](skills/family-finance-recurring/SKILL.md)和[月度复盘](skills/family-finance-monthly/SKILL.md)七项工作流。

如已有自己部署并完成鉴权的服务，将 FINANCE_MCP_URL 设为已核验且不含凭据的 HTTPS 地址，然后运行 `npm run plugin:pack -- --mcp-url "$FINANCE_MCP_URL" --output work/plugin`。输出目录须为空。生成文件后，还需在兼容客户端安装并单独授权。在新会话调用 get_connection_status 核对身份与权限。工具缺失时先检查安装和授权，切勿在对话里提供密钥。草稿需回到应用逐项核对。余额校正必须先预览再明确确认，重试前重新查询余额。

## 配置说明

[空值配置示例](../examples/runtime-config.json)仅列出私有托管所需的字段名，本机预览不读取该文件。请保留空值，托管环境的真实配置和密钥应另行私密管理。
