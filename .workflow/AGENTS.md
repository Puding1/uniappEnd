# AGENTS.md · AI 开发规范（DiaryMemo）

> 本文件是项目长期 AI 开发行为约束，遵循
> `.github/skills/project-bootstrap-workflow/references/base-protocol.md`（Base Engineering Protocol v2.2）。

## 1. 项目技术栈

| 项 | 值 |
| --- | --- |
| 框架 | uni-app（Vue3 + Vite，编译器 5.34） |
| 页面语法 | Vue3 `<script setup>` |
| 云开发 | uniCloud（`uniCloud.database()`），云数据库集合 `diary`；**默认关闭**，由 `constants/config.js` 的 `DATA_SOURCE` 控制 |
| 数据源 | 默认 `local`（`uni.setStorageSync`），零配置可运行；`cloud` 时走 uniCloud |
| UI | uni-ui 1.5.12（`uni_modules/` 内置：card / icons / tag / load-more / search-bar） |
| 样式 | SCSS，`rpx` 单位，flex 布局，全局变量见 `uni.scss` |
| 测试 | Node.js 内置 `node --test`（纯函数层） |
| 远程仓库 | GitHub |

## 2. 常用命令

| 用途 | 命令 |
| --- | --- |
| 安装依赖 | `npm install` |
| H5 开发 | `npm run dev:h5` |
| 微信小程序开发 | `npm run dev:mp-weixin` |
| H5 构建 | `npm run build:h5` |
| 微信小程序构建 | `npm run build:mp-weixin` |
| 单元测试 | `npm test` |
| HBuilderX | 直接导入项目根目录运行（根目录结构兼容 HBuilderX） |

> 构建产物统一输出到 `unpackage/dist/{dev|build}/<platform>`。

## 3. AI 行为约束

MUST：

- 以 `.workflow/readme.md`（含 `readme/` 章节）为唯一需求来源，不臆造需求。
- 任何修改前执行 `git status` / `git diff`，并在 `plan/before-snapshot.md` 记录快照。
- 按逻辑单元小步提交，提交信息符合 Conventional Commits。
- 每个逻辑单元完成后：跑验证流水线 → 更新 `plan/` 与 `tree.md` → 提交。
- 保持 `.workflow/` 工作流文档与 `docs/` 业务文档分离。

MUST NOT：

- 修改与当前任务无关的文件。
- 删除用户提供的源材料（`.workflow/readme.md`、根目录 `软件技术+《uniapp移动应用开发》+俞凯.doc`）。
- 执行 `git reset --hard`、`git push --force`、非必要 `rebase`。
- 硬编码密钥、Token、密钥类 `apiKey`。
- 修改 `.env` 等环境配置文件。
- 引入无必要依赖（引入需在 `decision.md` 记录理由）。

## 4. 项目约定

### 4.1 目录职责

| 目录 | 职责 |
| --- | --- |
| `pages/` | 页面（每页一个目录，含 `index.vue` 或同名 `.vue`） |
| `components/` | 自定义复用组件（PascalCase 目录名） |
| `services/` | 数据访问层：云数据库 CRUD、天气 API 请求 |
| `utils/` | 纯函数：格式化、映射、校验（可被单元测试直接导入） |
| `constants/` | 常量与枚举（心情、天气码等） |
| `uni_modules/` | uni-ui 组件（内置，勿改） |
| `uniCloud-aliyun/database/` | 云数据库集合 schema 与初始化数据 |
| `tests/` | `node --test` 单元测试（`*.test.mjs`） |
| `docs/` | 面向用户的业务文档（README 之外） |
| `.workflow/` | 工作流文档 |

### 4.2 编码约定

- 页面必须使用 `<script setup>`；生命周期优先用 `@dcloudio/uni-app` 的 `onLoad` / `onShow` / `onPullDownRefresh` / `onReachBottom`。
- `v-for` 必须绑定稳定 `key`。
- 所有数据操作必须包裹 try/catch，并使用 `uni.showLoading` / `uni.hideLoading` + `uni.showToast` 反馈。
- 数据访问统一走 `services/diary.js`，禁止页面直接调用 `uniCloud` 或 `uni.setStorageSync` 存取日记。
- 纯逻辑（映射、校验、格式化）放 `utils/` 并配单元测试；组件与页面不直接实现算法逻辑。
- 样式：`<style scoped lang="scss">`，优先复用 `uni.scss` 变量与 `App.vue` 中的 `.dm-*` 工具类。
- 注释：只解释“为什么”，不复述“做了什么”。

### 4.3 提交规范

`<type>: <简短描述>`，type ∈ `feat` `fix` `docs` `refactor` `test` `chore`。
每个提交必须是可构建的逻辑单元。

### 4.4 分支规范

`main` 保持可运行；功能开发在 `feature/<功能简称>` 分支，完成后合并回 `main`。

## 5. 明确禁止

- 提交包含敏感信息的文件。
- 一次性提交全部代码。
- 提交无法构建的代码。
- 修改 `uni_modules/` 下第三方组件源码。
