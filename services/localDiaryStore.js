/**
 * 本地存储数据源：以 uni.setStorageSync 持久化日记。
 * 纯查询逻辑在 utils/diaryStore.js，本文件只负责读写与种子数据。
 */
import { DIARY_COLLECTION } from '@/constants/diary.js'
import {
  computeStats,
  createDocId,
  filterDocs,
  paginateDocs,
  removeDocById,
  sortDocs,
  updateDocById,
} from '@/utils/diaryStore.js'

const STORAGE_KEY = `dm:${DIARY_COLLECTION}`

const SEED_DOCS = [
  {
    title: '欢迎使用 DiaryMemo',
    content:
      '这是第一条示例日记。\n\n右上角可以写日记，列表页支持搜索、心情筛选与收藏筛选。\n\n天气会随定位自动更新，日记会保存当时的天气，方便以后回忆那天的天空。',
    mood: 'happy',
    isFavorite: true,
    weather: { city: '广州', weatherCode: 1, temperature: 26 },
    offsetMs: 5 * 60 * 1000,
  },
  {
    title: '午后的一杯咖啡',
    content: '图书馆四楼靠窗的位置，阳光刚好落在笔记本上。\n写完页面路由那一节，顺手把这周的计划排了一遍。',
    mood: 'calm',
    isFavorite: false,
    weather: { city: '广州', weatherCode: 3, temperature: 22 },
    offsetMs: 26 * 60 * 60 * 1000,
  },
  {
    title: '雨天的傍晚',
    content: '下课后突然下雨，没带伞，在便利店门口等了二十分钟。\n雨停之后空气很凉，路上的灯一盏一盏亮起来。',
    mood: 'sad',
    isFavorite: false,
    weather: { city: '广州', weatherCode: 61, temperature: 18 },
    offsetMs: 50 * 60 * 60 * 1000,
  },
]

function buildSeedDocs(now = Date.now()) {
  return SEED_DOCS.map(({ offsetMs, ...doc }) => ({
    _id: createDocId(now - offsetMs, () => 0.5),
    ...doc,
    createdAt: now - offsetMs,
    updatedAt: now - offsetMs,
  }))
}

/** 读取全部日记；首次使用时写入示例数据，便于直接看到效果 */
export function readDocs() {
  try {
    const cached = uni.getStorageSync(STORAGE_KEY)
    if (Array.isArray(cached)) return cached
  } catch (error) {
    console.error('[local-store] 读取失败', error)
  }

  const seed = buildSeedDocs()
  writeDocs(seed)
  return seed
}

export function writeDocs(docs) {
  try {
    uni.setStorageSync(STORAGE_KEY, Array.isArray(docs) ? docs : [])
  } catch (error) {
    console.error('[local-store] 写入失败', error)
    throw new Error('本地存储写入失败，请检查设备存储空间')
  }
}

export function insertDoc(payload, now = Date.now()) {
  const docs = readDocs()
  const doc = { _id: createDocId(now), ...payload, createdAt: now, updatedAt: now }
  writeDocs([doc, ...docs])
  return doc
}

export function patchDoc(id, patch, now = Date.now()) {
  const docs = updateDocById(readDocs(), id, { ...patch, updatedAt: now })
  writeDocs(docs)
  return docs.find((doc) => doc._id === id) || null
}

export function deleteDoc(id) {
  const before = readDocs()
  const after = removeDocById(before, id)
  writeDocs(after)
  return before.length !== after.length
}

export function findDoc(id) {
  return readDocs().find((doc) => doc._id === id) || null
}

export function queryDocs(params = {}) {
  return filterDocs(sortDocs(readDocs()), params)
}

export function pageDocs(params = {}, skip = 0, pageSize = 10) {
  return paginateDocs(queryDocs(params), skip, pageSize)
}

export function recentDocs(limit = 5) {
  return sortDocs(readDocs()).slice(0, Math.max(1, limit))
}

export function stats() {
  return computeStats(readDocs())
}

/** 清空并重新写入示例数据（我的页可提供重置入口） */
export function resetDocs() {
  writeDocs(buildSeedDocs())
  return readDocs()
}
