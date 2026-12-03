/**
 * 日记查询的纯逻辑：参数归一化、正则转义、列表视图模型转换。
 * 与云数据库解耦，便于 node --test 覆盖边界条件。
 */
import { DIARY_PAGE_SIZE } from '../constants/diary.js'
import { getMood } from '../constants/mood.js'
import { formatAlmanacDate, formatRelative } from './format.js'
import { getWeatherArtwork, getWeatherGroup, getWeatherLabel } from './weatherCode.js'

const MOOD_VALUES = ['happy', 'calm', 'tired', 'sad', 'angry']
const MAX_KEYWORD_LENGTH = 50

/** 归一化列表查询参数：关键词、心情、收藏过滤与分页 */
export function normalizeQueryParams(params = {}) {
  const rawKeyword = typeof params.keyword === 'string' ? params.keyword.trim() : ''
  const keyword = rawKeyword.slice(0, MAX_KEYWORD_LENGTH)
  const mood = MOOD_VALUES.includes(params.mood) ? params.mood : ''
  const favoriteOnly = Boolean(params.favoriteOnly)

  const page = Math.max(0, Math.floor(Number(params.page) || 0))
  const rawSize = Math.floor(Number(params.pageSize) || DIARY_PAGE_SIZE)
  const pageSize = Math.min(Math.max(rawSize, 1), 50)

  return {
    keyword,
    mood,
    favoriteOnly,
    page,
    pageSize,
    skip: page * pageSize,
    hasFilter: Boolean(keyword || mood || favoriteOnly),
  }
}

/** 用户关键词要作为正则使用时必须转义，避免 `(` `*` 等导致查询报错 */
export function escapeRegExp(text) {
  return String(text ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 当前筛选条件的中文摘要，用于空态提示 */
export function describeFilters({ keyword, mood, favoriteOnly }) {
  const parts = []
  if (keyword) parts.push(`关键词「${keyword}」`)
  if (mood) parts.push(`心情「${getMood(mood).label}」`)
  if (favoriteOnly) parts.push('仅收藏')
  return parts.join('、')
}

/** 云数据库文档 → 列表/详情视图模型 */
export function toDiaryView(doc, now = Date.now()) {
  if (!doc || typeof doc !== 'object') return null

  const mood = getMood(doc.mood)
  const content = typeof doc.content === 'string' ? doc.content : ''
  const weather = doc.weather && typeof doc.weather === 'object' ? doc.weather : null
  const hasWeatherCode =
    weather &&
    (typeof weather.weatherCode === 'number' ||
      (typeof weather.weatherCode === 'string' && weather.weatherCode.trim() !== '')) &&
    Number.isFinite(Number(weather.weatherCode))
  const normalizedCode = hasWeatherCode ? Number(weather.weatherCode) : null

  return {
    id: doc._id || '',
    title: doc.title || '无标题',
    content,
    summary: content.replace(/\s+/g, ' ').slice(0, 80),
    mood: mood.value,
    moodLabel: mood.label,
    moodNote: mood.note,
    moodEmoji: mood.emoji,
    moodIcon: mood.icon,
    moodColor: mood.color,
    isFavorite: Boolean(doc.isFavorite),
    weather: weather
      ? {
          city: weather.city || '',
          temperature:
            weather.temperature !== null &&
            weather.temperature !== undefined &&
            weather.temperature !== '' &&
            Number.isFinite(Number(weather.temperature))
              ? Number(weather.temperature)
              : null,
          weatherCode: normalizedCode,
          label: normalizedCode !== null ? getWeatherLabel(normalizedCode) : '',
          group: normalizedCode !== null ? getWeatherGroup(normalizedCode) : 'cloudy',
          artwork: getWeatherArtwork(normalizedCode),
        }
      : null,
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
    timeText: formatRelative(doc.createdAt, now),
    almanac: formatAlmanacDate(doc.createdAt),
  }
}

export function toDiaryList(docs, now = Date.now()) {
  if (!Array.isArray(docs)) return []
  return docs.map((doc) => toDiaryView(doc, now)).filter(Boolean)
}
