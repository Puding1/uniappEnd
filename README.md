# DiaryMemo · 日记备忘录

> 《uni-app 移动应用开发》期末综合项目
> uni-app + Vue3 `script setup` + uni-ui + 定位实时天气

一个轻量的日记备忘录：记录每天的心情与文字，首页显示**当前定位城市**的实时天气，
并把当时的天气一起存进日记，方便以后回忆那天的天空。

## 功能一览

| 模块 | 功能 |
| --- | --- |
| 首页 | 定位天气卡片（实时温度/体感/湿度/风速/三日预报）、最近日记、快捷写日记 |
| 日记列表 | 关键词搜索（标题/正文）、心情筛选、收藏筛选、分页加载、下拉刷新 |
| 日记详情 | 完整内容、创建/更新时间、天气快照、收藏、编辑、删除（二次确认） |
| 写日记 | 标题/正文表单校验、心情选择、收藏开关、自动携带天气快照 |
| 我的 | 日记总数/收藏/近 7 天统计、数据存储说明、应用信息 |
| 天气 | 设备定位 → 逆地理编码取城市 → Open-Meteo 实时天气；10 分钟缓存；定位失败可手选城市 |

## 技术清单

| 项 | 说明 |
| --- | --- |
| 框架 | uni-app（Vue3 + Vite，编译器 5.34） |
| 语法 | Vue3 `<script setup>`、`ref` / `reactive` / `computed` |
| 组件 | uni-ui 1.5.12（`uni-search-bar` `uni-icons` `uni-load-more` `uni-card` `uni-tag`） |
| 路由 | `pages.json` 5 个页面 + 3 个 Tab；`uni.navigateTo` / `uni.switchTab` / `uni.navigateBack` |
| 数据 | **默认本地存储**（零配置）；可切换 uniCloud 云数据库（见下文） |
| 天气 | `uni.getLocation` + Open-Meteo + BigDataCloud 逆地理编码（均免 Key） |
| 样式 | SCSS、`rpx` 适配、flex 布局、全局变量集中在 `uni.scss` |
| 测试 | `node --test`（53 个纯逻辑用例） |

## 目录结构

```text
.
├── App.vue                 应用根组件与全局样式
├── main.js                 Vue3 入口
├── pages.json              页面、TabBar、easycom 配置
├── manifest.json           应用配置（定位权限、H5 路由）
├── uni.scss                SCSS 全局变量
├── pages/                  5 个页面
│   ├── index/              首页（天气 + 最近日记）
│   ├── list/               日记列表（搜索/筛选/分页）
│   ├── detail/             日记详情
│   ├── edit/               写日记 / 编辑
│   └── mine/               我的
├── components/             自定义复用组件
│   ├── weather-card/       天气卡片（首页 + 写日记页复用）
│   ├── diary-item/         日记条目（首页 + 列表页复用）
│   ├── city-picker/        城市搜索弹层
│   └── empty-state/        空态/错误态占位
├── composables/useWeather.js  天气组合式函数
├── services/               数据访问层
│   ├── diary.js            统一入口（local / cloud 双实现）
│   ├── localDiaryStore.js  本地存储数据源
│   └── weather.js          定位 + 天气 + 缓存
├── utils/                  纯函数（均有单元测试）
├── constants/              常量、心情枚举、数据源开关
├── uni_modules/            内置 uni-ui 组件
├── uniCloud-aliyun/        云数据库 schema 与初始化数据（可选启用）
├── tests/                  单元测试
├── scripts/uni.cjs         命令行构建启动器
└── static/                 底部导航图标与 AI 手绘水彩插画集（static/illustrations/）
```

## 开发环境

| 项 | 版本 |
| --- | --- |
| Node.js | ≥ 18（本项目验证于 v24.16.0；uni-app 编译器要求 ≥ 22.12） |
| npm | ≥ 9 |
| HBuilderX | 4.x（可选，也可直接用命令行） |

## 运行步骤

### 方式一：HBuilderX（推荐用于提交作业）

1. 用 HBuilderX 打开本项目根目录（`pages.json` 所在目录）。
2. 运行 → 运行到浏览器 → Chrome，即可在 H5 中预览。
3. 运行 → 运行到小程序模拟器 → 微信开发者工具（需先在 `manifest.json` 填写 `mp-weixin.appid`）。

> 首次运行会请求定位权限；拒绝或定位失败时，天气卡片会自动降级为默认城市，并提示可手动切换城市。

### 方式二：命令行

```bash
npm install

npm run dev:h5          # H5 开发（默认 http://localhost:5173）
npm run dev:mp-weixin   # 微信小程序开发，产物在 unpackage/dist/dev/mp-weixin

npm run build:h5        # H5 生产构建
npm run build:mp-weixin # 微信小程序生产构建

npm test                # 运行单元测试
```

构建产物统一输出到 `unpackage/dist/{dev|build}/<platform>`。

## 数据存储

### 默认：本地存储（零配置）

`constants/config.js` 中：

```js
export const DATA_SOURCE = 'local'
```

数据通过 `uni.setStorageSync` 持久化在设备本地，首次运行会自动写入 3 条示例日记，
可直接体验增删改查、搜索、筛选、分页等全部功能。

### 可选：uniCloud 云数据库

课程考核要求云数据库，本项目保留了完整实现，只需两步切换：

1. 把 `constants/config.js` 改为：

```js
export const DATA_SOURCE = 'cloud'
```

2. 在 HBuilderX 中：
   - 右键 `uniCloud-aliyun` 目录 → 关联（或创建）云服务空间；
   - 右键 `uniCloud-aliyun/database/diary.schema.json` → 上传 schema（集合 `diary` 自动创建）；
   - 可选：右键 `uniCloud-aliyun/database/db_init.json` → 初始化示例数据。

> 云数据库仅在 HBuilderX 运行环境可用；命令行/纯浏览器环境下 `uniCloud` 未注入，
> 因此默认使用本地存储保证项目可直接运行。

#### 集合 `diary` 字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `_id` | string | 主键 |
| `title` | string | 标题（≤ 40 字，必填） |
| `content` | string | 正文（≤ 2000 字，必填） |
| `mood` | string | 心情：`happy` `calm` `tired` `sad` `angry` |
| `isFavorite` | bool | 是否收藏 |
| `weather` | object | 天气快照 `{ city, weatherCode, temperature }` |
| `createdAt` / `updatedAt` | timestamp | 创建/更新时间 |

## 天气接口说明

| 用途 | 接口 | 是否需 Key |
| --- | --- | --- |
| 实时天气 + 三日预报 | `https://api.open-meteo.com/v1/forecast` | 否 |
| 经纬度 → 城市名 | `https://api.bigdatacloud.net/data/reverse-geocode-client` | 否 |
| 城市名搜索（定位失败兜底） | `https://geocoding-api.open-meteo.com/v1/search` | 否 |

- 天气结果缓存 10 分钟，避免频繁请求。
- 小程序真机运行需在微信公众平台配置上述域名为 request 合法域名；
  开发阶段可在微信开发者工具勾选「不校验合法域名」。

## 分工

| 角色 | 主要任务 |
| --- | --- |
| 页面开发 | `pages.json` 配置、首页/列表/详情/编辑/我的页面搭建与排版、TabBar |
| 交互逻辑 | 数据渲染、搜索筛选、分页、下拉刷新、表单校验、路由传参与条件渲染 |
| 天气模块 | 定位、天气 API 接入、缓存与降级、天气卡片组件 |
| 数据层 | 数据访问封装、本地存储实现、云数据库 schema 与切换 |
| Git 与文档 | 分支开发、提交规范、README、项目报告、截图整理 |

## Git 协同

- 远程仓库：GitHub
- 分支策略：`main` 保持可运行，功能分支 `feature/xxx` 开发后合并回 `main`
- 提交规范：Conventional Commits（`feat` / `fix` / `docs` / `refactor` / `test` / `chore`）

## 验证与截图

已在 **HBuilderX 5.24** 中导入并运行成功（`运行 → 运行到浏览器`，http://localhost:5173）。

- 单元测试：53 / 53 通过
- H5 构建 / 微信小程序构建：均通过
- 真实浏览器端到端验证：24 / 24 通过（页面跳转、传参、增删改查、搜索筛选、分页、校验、天气定位与城市切换）

运行截图见 [`docs/screenshots/`](docs/screenshots/)（10 张，覆盖首页/列表/详情/写日记/我的/搜索/筛选/城市切换）。
详细验证记录与缺陷修复过程见 [`docs/project-report.md`](docs/project-report.md)。

## 已实现的技术考核点

| 考核点 | 落点 |
| --- | --- |
| `pages.json` 页面/导航配置 | `pages.json`（5 页面 + 3 Tab + easycom） |
| 页面跳转与传参 | 列表/首页 → 详情（`?id=`）→ 编辑（`?id=`） |
| `uni.navigateBack` | 详情删除后、编辑保存后返回 |
| `v-model` / `v-for`（带 key）/ `v-if` | 列表、筛选、表单、空态 |
| `computed` / `ref` / `reactive` | 各页面与 `useWeather` |
| 自定义组件与父子传值 | `weather-card` `diary-item` `city-picker` `empty-state` |
| CRUD | `services/diary.js`：新增/查询/更新/删除 |
| loading + toast 反馈 | 保存、删除、刷新、筛选 |
| 条件筛选 / 关键词搜索 | 列表页搜索框 + 心情/收藏筛选 |
| 分页加载 / 下拉刷新 | `skip` + `limit` 语义 + `onPullDownRefresh` |
| 表单校验 | `utils/validator.js`（含单元测试） |
| uni-ui 组件 | 搜索栏、图标、加载更多、卡片、标签 |
