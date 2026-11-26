const { spawnSync } = require('node:child_process')
const path = require('node:path')

/**
 * uni-app CLI 启动器。
 * 项目采用 HBuilderX 兼容的根目录结构（pages.json / manifest.json 位于项目根），
 * 而 @dcloudio/vite-plugin-uni 默认以 <root>/src 作为输入目录，
 * 因此这里显式指定 UNI_INPUT_DIR / UNI_OUTPUT_DIR 后再调用官方 CLI。
 */
const root = path.resolve(__dirname, '..')
const args = process.argv.slice(2)
const command = args[0] === 'build' ? 'build' : 'dev'
const rest = args[0] === command ? args.slice(1) : args

const platformIndex = rest.indexOf('-p')
const platform = platformIndex >= 0 ? rest[platformIndex + 1] : 'h5'
const channel = command === 'build' ? 'build' : 'dev'

process.env.UNI_INPUT_DIR = root
process.env.UNI_OUTPUT_DIR = path.join(root, 'unpackage', 'dist', channel, platform)

const cli = path.join(root, 'node_modules', '@dcloudio', 'vite-plugin-uni', 'bin', 'uni.js')
const result = spawnSync(process.execPath, [cli, command, ...rest], {
  stdio: 'inherit',
  cwd: root,
  env: process.env,
})

process.exit(result.status === null ? 1 : result.status)
