/**
 * 本地日记文档的纯函数：筛选、排序、分页、ID 生成。
 * 不触碰任何 uni API，便于 node --test 直接覆盖。
 */
import { escapeRegExp } from './diaryQuery.js'

/** 关键词匹配标题或正文（不区分大小写） */
export function matchKeyword(doc, keyword) {
  const text = String(keyword ?? '').trim()
  if (!text) return true

  const reg = new RegExp(escapeRegExp(text), 'i')
  return reg.test(String(doc?.title ?? '')) || reg.test(String(doc?.content ?? ''))
}

/** 按关键词 + 心情 + 收藏筛选 */
export function filterDocs(docs, { keyword, mood, favoriteOnly } = {}) {
  const list = Array.isArray(docs) ? docs : []

  return list.filter((doc) => {
    if (!doc || typeof doc !== 'object') return false
    if (mood && doc.mood !== mood) return false
    if (favoriteOnly && !doc.isFavorite) return false
    return matchKeyword(doc, keyword)
  })
}

/** 按创建时间倒序；缺少时间戳的排最后 */
export function sortDocs(docs) {
  return [...(Array.isArray(docs) ? docs : [])].sort(
    (a, b) => Number(b?.createdAt || 0) - Number(a?.createdAt || 0)
  )
}

export function paginateDocs(docs, skip = 0, pageSize = 10) {
  const start = Math.max(0, Math.floor(Number(skip) || 0))
  const size = Math.max(1, Math.floor(Number(pageSize) || 10))
  return (Array.isArray(docs) ? docs : []).slice(start, start + size)
}

/** 本地文档 ID：时间戳 + 随机后缀，保证同毫秒内也不冲突 */
export function createDocId(now = Date.now(), random = Math.random) {
  return `${now.toString(36)}${Math.floor(random() * 1e6)
    .toString(36)
    .padStart(4, '0')}`
}

/** 用 patch 合并文档，返回新数组（不修改入参） */
export function updateDocById(docs, id, patch) {
  return (Array.isArray(docs) ? docs : []).map((doc) =>
    doc?._id === id ? { ...doc, ...patch } : doc
  )
}

export function removeDocById(docs, id) {
  return (Array.isArray(docs) ? docs : []).filter((doc) => doc?._id !== id)
}

/** 统计：总数、收藏数、近 7 天数量 */
export function computeStats(docs, now = Date.now()) {
  const list = Array.isArray(docs) ? docs.filter(Boolean) : []
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000

  return {
    total: list.length,
    favorites: list.filter((doc) => doc.isFavorite).length,
    weekly: list.filter((doc) => Number(doc.createdAt || 0) >= weekAgo).length,
  }
}
