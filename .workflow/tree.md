# tree.md · 目录结构说明

> 不记录 `node_modules/`、`unpackage/`、`dist/`、`.git/`、`.workflow/`、缓存与临时文件。

```text
uniappEnd/                       项目根（HBuilderX 可直接导入）
├── App.vue                      应用根组件：全局样式与 .dm-* 工具类
├── main.js                      Vue3 createSSRApp 入口
├── index.html                   H5 入口模板
├── pages.json                   页面路径、TabBar、easycom 配置
├── manifest.json                应用配置（定位权限、H5 标题与路由）
├── uni.scss                     SCSS 全局变量
├── vite.config.js               Vite + uni 插件配置
├── package.json                 依赖与脚本
├── jsconfig.json                路径别名 @/ → 项目根
├── .gitignore / .gitattributes  忽略规则与换行约定
├── README.md                    项目说明（简介/环境/运行/数据存储/天气 API）
├── scripts/
│   └── uni.cjs                  CLI 启动器（指定 UNI_INPUT_DIR，兼容根目录结构）
├── pages/                       页面
│   ├── index/index.vue          首页：问候语 + 天气卡片 + 最近日记
│   ├── list/list.vue            日记列表：搜索/筛选/分页/下拉刷新
│   ├── detail/detail.vue        日记详情：查看/收藏/删除/编辑入口
│   ├── edit/edit.vue            写日记 / 编辑：表单校验 + 天气快照
│   └── mine/mine.vue            我的：统计与信息
├── components/                  自定义复用组件
│   ├── weather-card/            天气卡片（首页 + 写日记页）
│   ├── diary-item/              日记条目（首页 + 列表页）
│   ├── city-picker/             城市搜索弹层
│   └── empty-state/             空态 / 错误态占位
├── composables/
│   └── useWeather.js            天气状态组合式函数
├── services/                    数据访问层
│   ├── diary.js                 日记数据统一入口（local / cloud 双实现）
│   ├── localDiaryStore.js       本地存储数据源与示例种子数据
│   └── weather.js               定位 + 天气 API + 10 分钟缓存
├── utils/                       纯函数（均有单元测试）
│   ├── format.js                日期与相对时间格式化
│   ├── validator.js             日记表单校验与归一化
│   ├── weatherCode.js           WMO 天气码 → 中文/emoji
│   ├── weatherApi.js            天气请求地址拼装与响应解析
│   ├── diaryQuery.js            查询参数归一化与视图模型转换
│   └── diaryStore.js            本地文档筛选/排序/分页/统计
├── constants/
│   ├── config.js                数据源开关（local / cloud）
│   ├── diary.js                 分页与字段长度常量
│   ├── mood.js                  心情枚举
│   └── app.js                   应用信息
├── uni_modules/                 内置 uni-ui 组件（card/icons/tag/load-more/search-bar）
├── uniCloud-aliyun/database/    云数据库集合 schema 与初始化数据（可选启用）
├── tests/                       node --test 单元测试（*.test.mjs）
├── docs/
│   ├── project-report.md        项目开发报告
│   └── screenshots/            运行截图（11 张）
└── static/
    ├── tab-*.png                抗锯齿手账风底部导航图标
    └── illustrations/          AI 生成手绘水彩插画集（窗景天气 5 幅、心绪印章 5 枚、案头横幅 1 幅、空态 2 幅）
```
