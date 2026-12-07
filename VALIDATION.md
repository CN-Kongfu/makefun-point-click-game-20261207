# 实测记录

## 环境与原创实现

- 开发与浏览器驱动：Node.js v26.13.1。
- 交付入口另用 Node.js v22.23.4 实际执行，与 kit 标示的评测版本一致。
- 桌面 Chrome 直接打开 `file://` 下的 `game/index.html`，不经过静态服务。
- 所有游戏源文件在当前 Codex 会话创建并迭代；官方 `vendor/makefun-game.ts` 单独按 kit 原样复制并核对 SHA-256。
- 图片由原创 Canvas 代码实际渲染，音效由原创 Web Audio 振荡器合成。

## 浏览器验证

运行 `node tools/playtest.mjs`，使用实际 Chrome 的原生鼠标事件和 Tab/Enter 键盘事件操作可见控件，不注入谜题状态。

已通过 26 项检查，包括：

- 英文模式完整鼠标通关、中文模式完整键盘通关。
- 未显影时不发放钥匙和邮票、海螺不可重复拾取。
- 锁着的潮钟拒绝海螺，缺少海螺时不消耗红线。
- 错误物品、错误旋律和缺少邮票均不会错误推进。
- NPC 记住收信人、修钟与最终投递；通关后保留回执与钥匙。
- 刷新恢复存档，手记快捷键、Escape、重开确认与取消、中文切换均有效。
- 1280×800 桌面视口没有页面溢出。
- 全程没有 HTTP(S) 请求，没有未捕获的浏览器异常。

`artifacts/playtest.json` 是本机完整结果记录，未放入公开仓库。`tools/playtest.mjs` 可复现操作与截图；其他系统可用 `CHROME_PATH` 指定自己的 Chrome 可执行文件。

## 实机截图

`screenshots/` 内 4 张 JPEG 均直接由 Chrome `Page.captureScreenshot` 保存，1280×800、质量 88，无裁剪、合成、修图或后期压缩。

1. `01-post-office.jpg`：开局、角色、三个主要热点、对白、两件初始物品。
2. `02-tide-carving.jpg`：退潮码头、可读线索与场景道具。
3. `03-tide-bell.jpg`：修复并调音后的潮钟室。
4. `04-a-light-home.jpg`：完成投递、灯塔亮起、NPC 回应与回执。

## 静态交付验证

运行以下命令验证截图规格、语法、钱包地址、vendor 一致性、dossier 大小与两次输出字节一致性：

```sh
node tools/verify.mjs
```

用 Node.js v22.23.4 连续运行交付入口，两次均成功；逐文件 SHA-256 比较全部相同。官方 vendor 的 SHA-256 与下载 kit 一致。最终结果以本机 `artifacts/verification.json` 为准。

## 页面设计检查

将 HTML 与实际 CSS 合并为仅供检查的临时文件，运行 `@gessobuild/anti-slop`。完整样式检查最终 PASS，severity 0、gating 0、advisory 0、externalStylesheets 0。

| 检查项 | 初次命中 | 修正 |
| --- | ---: | --- |
| `heavy-box-shadow` | 2 | 减轻页面和对话框阴影 |
| `redundant-border` | 6 | 去除已有背景区分的面板边框 |
| `dark-glow` | 3 | 去除不必要的饱和阴影 |
| `crushed-tracking` | 1 | 调整标题字距 |
| `tiny-body-text` | 10 | 将辅助文字提高至可读字号 |

## make.fun 预检查

kit 本地预检查已在 Git 提交与真实会话打包后运行，结果为 `ok: true`、`failed: []`。

- `thinking_reproduces`：1293 / 1311 行为本会话原创，98.6%，高于 30% 门槛；入口有 11 行原创代码。
- `thinking_revised`：剧情文件由 3 次写入/修改组成最终内容，入口由 2 次组成，高于 2 次门槛。
- `thinking_wellformed`、`thinking_in_window`、`thinking_turns`、`thinking_priced`、`transcripts_run_record` 均通过。
- 完整检查结果与原始日志保存在仓库以外的本机记录目录，不随源码公开。

该检查不能代替 make.fun 的线上受理、密封评分和盲轮名次；这些结果只能由平台给出。
