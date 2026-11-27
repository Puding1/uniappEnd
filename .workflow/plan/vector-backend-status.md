# Vector Backend Status

## Vector Backend Status

Backend:
`markdown-fallback`

Status:
`degraded`（知识索引可用，但无语义检索能力）

Environment:
- MCP Vector Backend：当前会话未暴露向量存储 / 语义检索类服务 → `UNAVAILABLE`
- Python 3.12.11 可用，但为遵守「不引入无必要依赖」原则，未安装本地向量库
- 因此落到 Markdown fallback

Index:
- `.workflow/tree.md`（L1：目录职责）
- `.workflow/AGENTS.md`（项目约定与命令）
- 源文件顶部职责注释（L2：file_summary）
- 源码本身（L3）

Initialization:
2026-11-26 10:40 完成检测与降级记录；2026-11-27 15:52 复核维持 fallback

Commit:
`7dea176`

## 定位协议使用情况

| 层级 | 载体 | 使用 |
| --- | --- | --- |
| L1 | `tree.md` + 目录结构 | 每轮任务开始定位模块 |
| L2 | 文件职责注释、`AGENTS.md` 目录表 | 定位具体文件 |
| L3 | 源文件 | 精确修改 |

直接进入 L3 的例外：用户显式给出文件路径时按豁免处理。

## Code Graph

Level:
`Level 3 — Static Analysis`（Vue SFC + ESM 无统一 AST 工具链；使用 ripgrep 正则 + 人工摘要）

实际影响分析手段：
- 检索符号使用点（如 `weatherSource`、`toggleFavorite` 残留检查）
- 端到端验证兜底（24 项断言覆盖跨模块行为）
