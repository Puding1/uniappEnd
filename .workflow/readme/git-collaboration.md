# Git 协同要求

> 课程原文要求 Gitee；**用户明确指令改为 GitHub**，其余协同要求沿用。

## 仓库

- 远程仓库托管于 **GitHub**，仓库公开，README 完整。
- 每位组员拥有独立且有效的 commit 记录，禁止一次性打包上传。

## 分支规范

```
main
 ├── feature/project-scaffold
 ├── feature/weather-module
 ├── feature/diary-crud
 ├── feature/ui-polish
 └── feature/docs-delivery
```

- `main` 保持可运行。
- 功能开发在 `feature/<功能简称>` 分支进行，完成后合并回 `main`（推荐 Pull Request）。
- 禁止 `push --force`、`reset --hard`。

## 提交规范（Conventional Commits）

`<type>: <简短描述>`，type ∈ `feat` `fix` `docs` `refactor` `test` `chore`。

## README 要求

项目名称、项目简介、组员分工、开发环境、拉取与运行步骤、云开发配置说明、天气 API 说明、目录结构。
