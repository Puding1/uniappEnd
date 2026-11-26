# 技术栈与规范

## 硬性技术栈

| 项 | 要求 |
| --- | --- |
| 框架 | uni-app（Vue3 + Vite 编译链路） |
| 语法 | Vue3 `script setup`（统一，不使用 Options API 页面） |
| 云开发 | uniCloud 云开发 + 云数据库（客户端 `uniCloud.database()`） |
| 组件库 | uni-ui（easycom 自动引入） |
| 布局与单位 | flex / grid 布局，`rpx` 移动端适配 |
| 内置组件 | `view` `text` `image` `scroll-view` `input` `button` |
| 远程仓库 | **GitHub** |
| 版本管理 | Git，分支开发 + Conventional Commits |

## 必用 API / 语法清单

- 页面路由：`uni.navigateTo` `uni.switchTab` `uni.navigateBack`，页面传参与参数接收。
- 响应式：`ref` `reactive` `computed`。
- 渲染：`v-model` `v-for`（MUST 绑定 `key`）`v-if` / `v-show`。
- 交互反馈：`uni.showLoading` `uni.hideLoading` `uni.showToast` `uni.showModal`。
- 云数据库：`add` `get` `where` `skip` `limit` `orderBy` `doc().update()` `doc().remove()`。
- 定位：`uni.getLocation`。
- 网络：`uni.request`（天气 API）。

## 编码规范

- 目录：`pages/` 页面、`components/` 自定义组件、`services/` 数据访问层、`utils/` 纯函数、`static/` 静态资源、`uniCloud-aliyun/database/` 云数据库集合与 schema。
- 命名：uni-ui 组件目录用 `kebab-case`，自有组件用 PascalCase 目录名；纯函数 `camelCase`。
- 样式：页面级 `<style scoped lang="scss">`，公共变量置于 `uni.scss`。
- 注释：只为需要澄清的逻辑写注释，不复述代码。
- 禁止：硬编码密钥/Token；一次性提交全部代码。
