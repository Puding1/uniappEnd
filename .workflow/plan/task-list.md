# 任务列表

> 状态：`- [ ]` 待开始 · `- [x]` 已完成

## Phase 2 — Project Bootstrap

- [x] T01 解析需求文档并生成 `.workflow/readme.md` 与 `readme/` 章节
- [x] T02 初始化 `.workflow/plan.md` 与 `plan/` 章节
- [ ] T03 搭建 uni-app Vue3 + Vite 工程（package.json / vite.config / index.html / main.js / App.vue / pages.json / manifest.json / uni.scss）
- [ ] T04 创建 `.gitignore`、`.workflow/AGENTS.md`、`.workflow/tree.md`、`.workflow/decision.md`
- [ ] T05 `git init` + 初始提交 `chore: initial commit with project scaffold and gitignore`
- [ ] T06 建立知识索引（Vector Backend 检测或 Markdown fallback）

## Phase 3 — Incremental Development

### 分支 `feature/weather-module`
- [ ] T07 `utils/weather.js`：WMO 天气码映射、温度/风速格式化、日期格式化（纯函数）
- [ ] T08 `test/utils/weather.spec.js`：天气码映射与格式化单元测试
- [ ] T09 `services/weather.js`：定位 + Open-Meteo 当前天气 + 逆地理编码 + 10 分钟缓存
- [ ] T10 `components/WeatherCard.vue`：天气卡片（含错误态与城市切换入口）

### 分支 `feature/diary-crud`
- [ ] T11 `utils/validator.js` + 单元测试：日记表单校验
- [ ] T12 `services/diary.js`：云数据库 CRUD（add / 分页查询 / 条件筛选 / 关键词 / 详情 / update / remove）
- [ ] T13 `uniCloud-aliyun/database/diary.schema.json` 与 `db_init.json`：集合与 schema
- [ ] T14 `components/DiaryItem.vue` + `components/EmptyState.vue`：复用组件

### 分支 `feature/pages-ui`
- [ ] T15 `pages.json` + TabBar 资源：页面与导航配置
- [ ] T16 首页 `pages/index/index.vue`
- [ ] T17 列表页 `pages/list/list.vue`（搜索/筛选/分页/下拉刷新）
- [ ] T18 详情页 `pages/detail/detail.vue`
- [ ] T19 新增/编辑页 `pages/edit/edit.vue`
- [ ] T20 我的 `pages/mine/mine.vue`

### 分支 `feature/docs-delivery`
- [ ] T21 `README.md`（简介/分工/环境/运行/云开发/天气 API）
- [ ] T22 `docs/project-report.md`（项目开发报告）
- [ ] T23 同步 `.workflow/tree.md`、`plan.md`、`decision.md`

## Phase 4 — Verification & Delivery

- [ ] T24 单元测试通过
- [ ] T25 `build:h5` 构建通过
- [ ] T26 `build:mp-weixin` 构建通过
- [ ] T27 敏感信息检索检查
- [ ] T28 交付报告
