# 待确认项（Open Questions）

| # | 问题 | 处理结果 | 状态 |
| --- | --- | --- | --- |
| Q1 | GitHub 远程仓库地址与推送凭证：环境未检测到 `GITHUB_TOKEN` / `GH_TOKEN`，也未安装 `gh` CLI | 本地完成 `git init` + 3 个 feature 分支 + 合并历史；远程推送待用户提供地址与凭证 | 待用户 |
| Q2 | uniCloud 服务空间需在 HBuilderX 手动关联，命令行环境 `uniCloud.database()` 为 `undefined` | 用户明确「不用云服务」。数据层改为 `DATA_SOURCE` 开关：默认 `local`（本地存储，零配置可跑），`cloud`（uniCloud，schema 与初始化数据已备） | 已解决 |
| Q3 | 组员分工信息（姓名 / 学号）未知 | README 与报告使用角色占位（页面开发 / 交互逻辑 / 天气模块 / 数据层 / Git 文档），用户可自行替换 | 待用户 |
| Q4 | 是否需要小程序端真机验证 | 已产出 `build:mp-weixin` 构建产物；真机需 `appid` 与 request 合法域名，属用户环境配置 | 待用户 |
| Q5 | 天气 API 是否需要密钥 | 选用三个免 Key 的公开接口（Open-Meteo ×2、BigDataCloud），不需密钥，避免敏感信息入库 | 已解决 |

## 已关闭问题

| # | 问题 | 结论 |
| --- | --- | --- |
| C1 | 项目应使用 HBuilderX 的 `src/` 结构还是根目录结构？ | 根目录结构（`pages.json` 位于根），HBuilderX 可直接导入运行；命令行通过 `scripts/uni.cjs` 注入 `UNI_INPUT_DIR` 构建 |
| C2 | 云数据库 `where()` 多次链式调用是否生效？ | 不生效，只保留最后一次条件；改为合并为单个条件对象 |
| C3 | `uni-search-bar` 为何初始无输入框？ | 组件设计：点击占位符后才显示 `input`；交互与测试均按此流程处理 |
