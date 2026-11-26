# 页面与路由设计

## 页面清单（5 个独立页面，满足「至少 4 个」）

| # | 页面 | 路径 | 职责 | 路由方式 |
| --- | --- | --- | --- | --- |
| 1 | 首页 | `pages/index/index` | 天气卡片 + 最近日记 + 快捷入口 | Tab（`switchTab`） |
| 2 | 日记列表 | `pages/list/list` | 搜索 / 筛选 / 分页 / 下拉刷新 | Tab（`switchTab`） |
| 3 | 日记详情 | `pages/detail/detail` | 查看 / 删除 / 跳转编辑 | `navigateTo` + 传参 `id` |
| 4 | 写日记 / 编辑 | `pages/edit/edit` | 新增或编辑（参数 `id` 可选） | `navigateTo` |
| 5 | 我的 | `pages/mine/mine` | 统计 / 云服务说明 / 关于 | Tab（`switchTab`） |

## pages.json 要求

- 3 个 TabBar 页面：首页、列表、我的，配置 `tabBar` 文字与图标。
- 每个页面配置 `style.navigationBarTitleText`，首页使用自定义导航（沉浸式）以承载天气卡片。
- 配置 `easycom` 规则以自动引入 uni-ui 组件。

## 跳转与传参

| 从 | 到 | API | 参数 |
| --- | --- | --- | --- |
| 首页/列表 | 详情 | `uni.navigateTo` | `?id=<_id>` |
| 首页/列表/详情 | 编辑 | `uni.navigateTo` | `?id=<_id>`（新增时不传） |
| 编辑 | 上一页 | `uni.navigateBack` | 保存成功后返回并由 `onShow` 刷新 |

- 参数接收：页面 `onLoad(options)` 读取 `options.id`。
- 列表刷新联动：返回时通过 `onShow` 重新加载数据。

## 组件复用规划

| 组件 | 使用位置 | 说明 |
| --- | --- | --- |
| `WeatherCard` | 首页、写日记页 | 天气展示卡片，支持 `compact` 形态 |
| `DiaryItem` | 首页、列表页 | 日记条目卡片，`props` 传入数据，`emit` 点击事件 |
| `EmptyState` | 列表、首页、详情 | 空态与错误态占位 |
