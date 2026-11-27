# 验收对照

> 状态依据：`docs/project-report.md` 第 7 节验证记录（HBuilderX 5.24 + 真实浏览器 24 项端到端断言）。

| 编号 | 验收项 | 状态 | 依据 |
| --- | --- | --- | --- |
| AC-01 | `pages.json` 配置 5 页面 + 3 Tab，编译无致命报错 | ✅ | `pages.json`；HBuilderX「项目 uniappEnd 编译成功」 |
| AC-02 | 页面跳转与传参（列表 → 详情 → 编辑） | ✅ | E2E #9 / #11 断言 URL 含 `?id=` |
| AC-03 | 全部页面使用 Vue3 `script setup` | ✅ | 5 个页面均以 `<script setup>` 开头 |
| AC-04 | `v-for` 绑定 `key`；使用 `v-if`/`v-model` | ✅ | 列表、筛选、表单、空态 |
| AC-05 | 查询 + 新增可用，刷新后数据仍在 | ✅ | E2E #16 新增进入列表；#22 刷新后持久化 |
| AC-06 | 修改、删除可用，操作前后有 loading 与提示 | ✅ | E2E #15 编辑保存；#17 删除并返回；#21 星标 toast |
| AC-07 | 关键词搜索、心情筛选、收藏筛选可用 | ✅ | E2E #6 / #7 / #8 |
| AC-08 | 分页加载（`skip`+`limit`）与下拉刷新 | ✅ | `listDiaries` 分页 + `onReachBottom` / `onPullDownRefresh` |
| AC-09 | 表单校验拦截非法输入 | ✅ | E2E #14 空标题被拦截；`tests/validator.test.mjs` |
| AC-10 | 定位 + 天气 API 联网获取，异常有降级 | ✅ | E2E #2 / #23；拒绝定位时降级为默认城市并提示 |
| AC-11 | 自定义组件 ≥ 2 个并被复用 ≥ 2 处 | ✅ | `weather-card`（首页 + 写日记）、`diary-item`（首页 + 列表）、`city-picker`、`empty-state` |
| AC-12 | uni-ui 组件 ≥ 3 类被使用 | ✅ | `uni-search-bar`、`uni-icons`、`uni-load-more`、`uni-card`、`uni-tag` |
| AC-13 | 单元测试通过 | ✅ | `npm test` → 53 / 53 |
| AC-14 | H5 + 微信小程序构建通过 | ✅ | `build:h5` / `build:mp-weixin` 均 DONE |
| AC-15 | Git 历史为多个逻辑单元提交，符合 Conventional Commits | ✅ | 10 个提交，3 条分支合并记录 |
| AC-16 | README 完整 | ✅ | 简介 / 功能 / 技术清单 / 目录 / 环境 / 运行 / 数据存储 / 天气 API / 分工 |
| AC-17 | 无敏感信息入库 | ✅ | 全仓库 Key/Token/密码扫描仅命中策略说明文字 |

## 交付物对照

| 交付项 | 状态 | 位置 |
| --- | --- | --- |
| 源码 | ✅ | 项目根目录（`.gitignore` 已排除 `node_modules` / `unpackage`） |
| README | ✅ | `README.md` |
| 项目开发报告 | ✅ | `docs/project-report.md` |
| 运行截图 | ✅ | `docs/screenshots/`（10 张） |
| GitHub 远程仓库 | ⏳ 待用户 | 需仓库地址与凭证，当前环境无 `GITHUB_TOKEN` / `gh` |
| 云服务说明 | ✅（可选） | README「可选：uniCloud 云数据库」 |

## 未达成 / 待用户完成

| 编号 | 项 | 原因 |
| --- | --- | --- |
| U01 | 推送 GitHub | 无凭证；本地已具备完整可推送历史 |
| U02 | 组员姓名学号 | 未提供，README 与报告使用角色占位 |
| U03 | 小程序真机 | 需 `mp-weixin.appid` 与 request 合法域名配置 |
| U04 | GitHub 提交记录截图 | 依赖 U01 |
