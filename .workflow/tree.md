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
├── scripts/uni.cjs              CLI 启动器（指定 UNI_INPUT_DIR，兼容根目录结构）
├── pages/                       页面
├── components/                  自定义复用组件
├── services/                    数据访问层
├── utils/                       纯函数（含单元测试覆盖）
├── constants/                   常量与枚举
├── uni_modules/                 内置 uni-ui 组件
├── uniCloud-aliyun/database/    云数据库集合 schema 与初始化数据
├── tests/                       node --test 单元测试
├── docs/                        业务文档
└── static/                      静态资源
```
