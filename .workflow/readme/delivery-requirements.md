# 交付物要求

| 交付项 | 内容 |
| --- | --- |
| 源码包 | 完整 uni-app 项目，剔除 `node_modules`、`unpackage`、`dist` |
| GitHub 仓库 | 公开仓库链接，提交记录可追溯 |
| README.md | 项目名称、分工、开发环境、运行步骤、云开发说明 |
| 项目说明文档 | `docs/project-report.md`：选题、功能、技术清单、协同方案、分工、难点 |
| 运行截图 | 首页、列表页、详情页、写日记页、天气卡片、Git 提交记录（≥ 5 张） |
| 云服务说明 | **可选**：`constants/config.js` 切换 `DATA_SOURCE = 'cloud'` 后，云空间创建、集合 `diary` 与权限、schema 导入步骤 |

## 提交前检查

- 隐私/密钥检查（无 `apiKey`、`token`、`secret`）。
- 剔除构建产物与依赖目录。
- 项目导入 HBuilderX 可正常编译运行。
