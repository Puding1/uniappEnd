# Decision Log

## Decision
Date: 2026-11-27

Context: 课程要求使用 uniCloud 云数据库，但云服务空间需在 HBuilderX 中手动关联；实测命令行/浏览器环境下 `uniCloud.database()` 返回 undefined，项目无法直接演示，用户明确表示「不用云服务了，这个麻烦」。

Decision: 数据层抽象为 `services/diary.js` 单一入口，通过 `constants/config.js` 的 `DATA_SOURCE` 切换实现：
`local`（默认，`uni.setStorageSync` 持久化，自带示例数据）与 `cloud`（uniCloud 云数据库）。

Reason: 默认本地存储让项目零配置即可完整运行与演示；同时保留云数据库完整实现（含 `uniCloud-aliyun/database` 的 schema 与 db_init），把 `DATA_SOURCE` 改为 `'cloud'` 并关联服务空间即可满足课程的云开发考核项。

Alternatives: 完全移除 uniCloud 代码；或强制要求配置云空间后才能运行。

Rejected: 移除 uniCloud —— 会丢失课程 22 分的云数据库硬性要求与可切换能力；强制云空间 —— 项目无法直接运行，已被用户否决。

## Decision
Date: 2026-11-26

Context: 课程要求「项目导入 HBuilderX 可正常编译运行」，同时需要在无 HBuilderX 的环境下完成自动化验证（构建 + 测试）。

Decision: 采用 **HBuilderX 兼容的根目录结构**（`pages.json` / `manifest.json` / `App.vue` / `main.js` 位于项目根），并通过 `scripts/uni.cjs` 在调用官方 CLI 前注入 `UNI_INPUT_DIR=<root>`、`UNI_OUTPUT_DIR=unpackage/dist/{build|dev}/<platform>`。

Reason: 根目录结构使 HBuilderX 可直接导入运行；CLI 启动器让同一份代码在 CI/命令行下也能构建，无需维护两套目录。

Alternatives: 使用官方 `uni-preset-vue` 的 `src/` 结构（HBuilderX 导入需额外配置，且课程要求导入即可运行）。

Rejected: `src/` 结构 —— 与「导入 HBuilderX 可正常运行」的验收要求冲突。

## Decision
Date: 2026-11-26

Context: uni-ui 组件需要在小程序/H5 构建中可用，且 HBuilderX 导入后应零配置。

Decision: 将用到的 uni-ui 组件（`uni-card` `uni-icons` `uni-tag` `uni-load-more` `uni-search-bar`，版本 1.5.12）以 `uni_modules/` 形式内置，并通过 `pages.json` 的 `easycom.custom` 规则自动引入。

Reason: `uni_modules` 是 HBuilderX 原生机制，导入即用；同时避免依赖 npm 安装与 easycom 扫描路径差异。

Alternatives: 通过 npm 安装 `@dcloudio/uni-ui` 并用 `easycom` 指向 `node_modules`。

Rejected: npm 方案在 HBuilderX 中需要额外配置 easycom 路径，且小程序构建对 `node_modules` 内 `.vue` 组件的解析不稳定。

## Decision
Date: 2026-11-26

Context: 项目采用 `"type": "module"`（便于 `node --test` 直接运行 ESM 测试），但 `@dcloudio/vite-plugin-uni` 为 CJS 包，ESM 下默认导入会得到命名空间对象。

Decision: `vite.config.js` 中对插件做 default 互操作兜底：`const uni = typeof uniPlugin === 'function' ? uniPlugin : uniPlugin.default`。

Reason: 实测在 ESM 配置下直接 `uni()` 会抛 `uni is not a function`；兜底后构建稳定。

## Decision
Date: 2026-11-26

Context: 天气模块需要联网 API，而课程禁止提交密钥；用户要求「天气用 api，api 联网搜索，天气用定位」。

Decision: 定位使用 `uni.getLocation`；天气使用 **Open-Meteo**（`api.open-meteo.com`，免 Key）；经纬度→城市名使用 **BigDataCloud reverse-geocode-client**（免 Key）；定位失败时用 **Open-Meteo Geocoding** 按城市名搜索兜底。

Reason: 三个接口均无需 API Key，可公开运行且无额度门槛；Open-Meteo 同时提供 WMO 天气码，便于统一映射。

Alternatives: 和风天气 / 高德天气（需 Key）；本地写死天气数据（违反「联网获取」要求）。

Rejected: 需 Key 的服务 —— 会把密钥写入仓库，违反安全要求。

## Decision
Date: 2026-11-26

Context: 用户明确要求「不用 gitee，用 github」。

Decision: 远程仓库使用 GitHub，其余协同要求（分支开发、Conventional Commits、多人独立提交）沿用课程考核方案。

Reason: 用户指令优先于文档默认要求；GitHub 与课程要求的 Git 协同能力等价。
