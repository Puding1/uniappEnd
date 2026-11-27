/**
 * 日记数据访问层：对页面暴露统一接口，内部按 DATA_SOURCE 选择本地存储或云数据库。
 *
 * - 'local'（默认）：零配置可运行，数据持久化在设备本地存储。
 * - 'cloud'：使用 uniCloud 云数据库，需在 HBuilderX 中关联服务空间。
 */
import { DATA_SOURCE } from '@/constants/config.js'
import { DIARY_COLLECTION, DIARY_RECENT_LIMIT } from '@/constants/diary.js'
import {
  escapeRegExp,
  normalizeQueryParams,
  toDiaryList,
  toDiaryView,
} from '@/utils/diaryQuery.js'
import { normalizeDiaryForm } from '@/utils/validator.js'
import {
  deleteDoc,
  findDoc,
  insertDoc,
  pageDocs,
  patchDoc,
  recentDocs,
  stats as localStats,
} from './localDiaryStore.js'

const CLOUD_MISSING_MESSAGE =
  '云服务未配置：请在 HBuilderX 中关联 uniCloud 服务空间，或将 constants/config.js 的 DATA_SOURCE 改回 local'

const isCloud = DATA_SOURCE === 'cloud'

function getCollection() {
  const database = typeof uniCloud === 'undefined' ? null : uniCloud.database?.()
  if (!database) throw new Error(CLOUD_MISSING_MESSAGE)
  return database.collection(DIARY_COLLECTION)
}

/** 错误 → 面向用户的中文提示 */
export function toFriendlyError(error, fallback = '操作失败，请稍后重试') {
  const message = String(error?.message || error?.errMsg || '')
  if (/uniCloud is not defined|云服务未初始化|Cannot read properties of undefined/.test(message)) {
    return CLOUD_MISSING_MESSAGE
  }
  if (/collection.*not.*exist|DATABASE_COLLECTION_NOT_EXIST/i.test(message)) {
    return '数据库集合不存在：请先创建 diary 集合并上传 schema'
  }
  if (/quota|存储空间/i.test(message)) {
    return '本地存储空间不足，请清理后再试'
  }
  if (/timeout|network|request:fail/i.test(message)) {
    return '网络异常，请检查网络后重试'
  }
  return message || fallback
}

async function run(task, fallbackMessage) {
  try {
    return await task()
  } catch (error) {
    console.error('[diary] 操作失败', error)
    throw new Error(toFriendlyError(error, fallbackMessage))
  }
}

export function createDiary(form, weatherSnapshot = null) {
  const payload = normalizeDiaryForm(form)

  return run(async () => {
    if (!isCloud) {
      const doc = insertDoc({ ...payload, weather: weatherSnapshot })
      return { id: doc._id }
    }

    const now = Date.now()
    const res = await getCollection().add({
      ...payload,
      weather: weatherSnapshot,
      createdAt: now,
      updatedAt: now,
    })
    return { id: res.id }
  }, '保存日记失败')
}

export function updateDiary(id, form) {
  if (!id) throw new Error('缺少日记 ID')
  const payload = normalizeDiaryForm(form)

  return run(async () => {
    if (!isCloud) {
      const doc = patchDoc(id, payload)
      if (!doc) throw new Error('日记不存在或已被删除')
      return { updated: 1 }
    }

    const res = await getCollection()
      .doc(id)
      .update({ ...payload, updatedAt: Date.now() })
    return { updated: res.updated }
  }, '更新日记失败')
}

export function removeDiary(id) {
  if (!id) throw new Error('缺少日记 ID')

  return run(async () => {
    if (!isCloud) {
      const removed = deleteDoc(id)
      if (!removed) throw new Error('日记不存在或已被删除')
      return { deleted: 1 }
    }

    const res = await getCollection().doc(id).remove()
    return { deleted: res.deleted }
  }, '删除日记失败')
}

export function getDiaryById(id) {
  if (!id) throw new Error('缺少日记 ID')

  return run(async () => {
    if (!isCloud) {
      return toDiaryView(findDoc(id))
    }

    const res = await getCollection().doc(id).get()
    const doc = Array.isArray(res.data) ? res.data[0] : res.data
    return toDiaryView(doc)
  }, '加载日记失败')
}

export function listDiaries(params = {}) {
  const query = normalizeQueryParams(params)

  return run(async () => {
    if (!isCloud) {
      const list = toDiaryList(pageDocs(query, query.skip, query.pageSize))
      return {
        list,
        page: query.page,
        pageSize: query.pageSize,
        hasMore: list.length === query.pageSize,
      }
    }

    // 云数据库的 where 只能调用一次，故合并为单个条件对象（隐式 AND）
    const condition = {}
    if (query.keyword) {
      const reg = new RegExp(escapeRegExp(query.keyword), 'i')
      condition.$or = [{ title: reg }, { content: reg }]
    }
    if (query.mood) condition.mood = query.mood
    if (query.favoriteOnly) condition.isFavorite = true

    const collection = getCollection()
    const scoped = Object.keys(condition).length ? collection.where(condition) : collection

    const res = await scoped
      .orderBy('createdAt', 'desc')
      .skip(query.skip)
      .limit(query.pageSize)
      .get()

    const list = toDiaryList(res.data)
    return {
      list,
      page: query.page,
      pageSize: query.pageSize,
      hasMore: list.length === query.pageSize,
    }
  }, '加载日记列表失败')
}

export function listRecentDiaries(limit = DIARY_RECENT_LIMIT) {
  return run(async () => {
    if (!isCloud) {
      return toDiaryList(recentDocs(limit))
    }

    const res = await getCollection().orderBy('createdAt', 'desc').limit(limit).get()
    return toDiaryList(res.data)
  }, '加载最近日记失败')
}

export function getDiaryStats() {
  return run(async () => {
    if (!isCloud) {
      return localStats()
    }

    const collection = getCollection()
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    const [all, favorites, weekly] = await Promise.all([
      collection.count(),
      collection.where({ isFavorite: true }).count(),
      collection.where({ createdAt: uniCloud.database().command.gte(weekAgo) }).count(),
    ])

    return {
      total: all.total || 0,
      favorites: favorites.total || 0,
      weekly: weekly.total || 0,
    }
  }, '加载统计失败')
}
