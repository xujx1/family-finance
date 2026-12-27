# Reproducing the synthetic fixtures / 合成样例复算

These independent examples exercise cents, pending payments and quote conversion. Symbols in parser tests are public labels. All prices below are invented. No trade is submitted.

| Example / 场景 | Construction / 构造规则 |
| --- | --- |
| Cash / 现金 | 810000 + 2345 cents = 8123.45 |
| Portfolio / 组合 | 1100.25 + 2200.50 in funds plus cash and 10 × 120.25 USD converted at 7.2 = 20082.20 CNY. Replacing the quote with a 1000 USD snapshot gives 18624.20 CNY. |
| Cash flow / 收支 | 9000 + 1000 income less 2000 + 500 in loan payments leaves 7500. |
| Budget / 预算 | 8123.45 − 12000 − 500 − 2500 = −6876.55. In a separate approval case the first Saturday of February 2027 has a budget of 80000 split into 79876.55 principal and 123.45 interest. |
| Scenario / 情景 | Initial quantities 120, 130, 8, 6 at USD 20.25, 10.50, 50.75, 30.00 give 4381.00. Sell 80 each of the first two and buy 80 of the third. The gap before fees is 4060 − 2460 = 1600. Holdings total 5981.00. |

以上各场景独立构造。现金按整数分生成，预算日期取指定月份的首个星期六。证券代码用于检验别名解析，价格与持仓均为虚构值。测试数据与真实账本隔离。
