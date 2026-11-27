# 任务列表

> 状态：`- [ ]` 待开始 · `- [x]` 已完成

## Phase 2 — Project Bootstrap

- [x] T01 解析需求文档并生成 `.workflow/readme.md` 与 `readme/` 章节
- [x] T02 初始化 `.workflow/plan.md` 与 `plan/` 章节
- [x] T03 搭建 uni-app Vue3 + Vite 工程（`package.json` / `vite.config.js` / `index.html` / `main.js` / `App.vue` / `pages.json` / `manifest.json` / `uni.scss` / `scripts/uni.cjs`）
- [x] T04 创建 `.gitignore`、`.gitattributes`、`.workflow/AGENTS.md`、`.workflow/tree.md`、`.workflow/decision.md`
- [x] T05 `git init` + 初始提交 `chore: initial commit with project scaffold and gitignore`
- [x] T06 建立知识索引（MCP 不可用、Python fallback 未启用 → Markdown fallback，状态记录于 `plan/vector-backend-status.md`）

## Phase 3 — Incremental Development

### 分支 `feature/core-utils`

- [x] T07 `constants/mood.js`、`constants/diary.js`、`constants/app.js`、`constants/config.js`：枚举与共享常量
- [x] T08 `utils/weatherCode.js`、`utils/format.js`、`utils/validator.js`：天气码映射、日期格式化、表单校验
- [x] T09 `tests/weatherCode.test.mjs`、`tests/format.test.mjs`、`tests/validator.test.mjs`：纯函数单元测试

### 分支 `feature/weather-module`

- [x] T10 `utils/weatherApi.js`：请求地址拼装与 Open-Meteo 响应解析
- [x] T11 `tests/weatherApi.test.mjs`：解析与降级单元测试
- [x] T12 `services/weather.js`：定位 + 逆地理编码 + 当前天气 + 10 分钟缓存 + 城市兜底
- [x] T13 `composables/useWeather.js`：天气状态组合式函数
- [x] T14 `components/weather-card/weather-card.vue`：天气卡片（错误态、降级提示、刷新）
- [x] T15 `components/city-picker/city-picker.vue`：城市搜索弹层

### 分支 `feature/diary-crud`

- [x] T16 `utils/diaryQuery.js`、`utils/diaryStore.js`：查询参数归一化、视图模型转换、本地筛选/排序/分页/统计
- [x] T17 `tests/diaryQuery.test.mjs`、`tests/diaryStore.test.mjs`：查询与本地存储算法单元测试
- [x] T18 `services/localDiaryStore.js`：本地存储数据源与示例种子数据
- [x] T19 `services/diary.js`：数据访问统一入口（`DATA_SOURCE` 切换 local / cloud）
- [x] T20 `uniCloud-aliyun/database/diary.schema.json` + `db_init.json`：云数据库集合 schema 与初始化数据
- [x] T21 `components/diary-item/diary-item.vue`、`components/empty-state/empty-state.vue`：复用组件
- [x] T22 `pages.json`：5 个页面 + 3 个 TabBar + easycom 配置；`static/tab-*.png` 图标
- [x] T23 `pages/index/index.vue`：首页（问候语 + 天气卡片 + 最近日记）
- [x] T24 `pages/list/list.vue`：列表页（搜索 / 心情筛选 / 收藏筛选 / 分页 / 下拉刷新）
- [x] T25 `pages/detail/detail.vue`：详情页（收藏 / 删除 / 编辑入口）
- [x] T26 `pages/edit/edit.vue`：写日记 / 编辑（表单校验 + 天气快照）
- [x] T27 `pages/mine/mine.vue`：我的（统计 / 数据存储说明 / 应用信息）

### 分支 `feature/docs-delivery`

- [x] T28 `README.md`：项目简介、功能、技术清单、目录结构、运行步骤、数据存储与天气 API 说明、分工
- [x] T29 `docs/project-report.md`：项目开发报告
- [x] T30 `docs/screenshots/`：10 张实际运行截图
- [x] T31 同步 `.workflow/tree.md`、`plan/`、`decision.md`

## Phase 4 — Verification & Delivery

- [x] T32 单元测试通过（`npm test`，53 / 53）
- [x] T33 H5 构建通过（`npm run build:h5`）
- [x] T34 微信小程序构建通过（`npm run build:mp-weixin`）
- [x] T35 HBuilderX 5.24 编译运行通过（`launch web` → `http://localhost:5173/`）
- [x] T36 真实浏览器端到端验证（Playwright，24 / 24 通过）
- [x] T37 验证中发现的 7 个缺陷已修复并回归
- [x] T38 敏感信息检索检查（无 Key / Token / 密码）
- [x] T39 交付报告输出

## 待用户完成（非 Agent 可代办）

- [ ] U01 推送至 GitHub 远程仓库（需仓库地址与凭证；当前环境无 `GITHUB_TOKEN` / `gh`）
- [ ] U02 替换 README 与报告中的分工占位为实际组员姓名学号
- [ ] U03 微信小程序真机：填写 `manifest.json` 的 `mp-weixin.appid` 并配置 request 合法域名
- [ ] U04 补充 GitHub 提交记录截图（用于证明 Git 协同过程）
