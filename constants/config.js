/**
 * 数据源开关。
 *
 * 'local' —— 使用 uni 本地存储，零配置即可运行（默认）。
 * 'cloud' —— 使用 uniCloud 云数据库，需在 HBuilderX 中关联云服务空间
 *            并上传 uniCloud-aliyun/database 下的 schema。
 */
export const DATA_SOURCE = 'local'

export const CLOUD_MISSING_MESSAGE = '云服务未配置：可在 constants/config.js 切换回本地存储'
