import { DIARY_CONTENT_MAX, DIARY_TITLE_MAX } from '../constants/diary.js'

/**
 * 日记表单校验。返回第一个错误信息，通过时返回空串。
 * 表单页与单元测试共用同一套规则。
 */
export function validateDiaryForm(form = {}) {
  const title = normalize(form.title)
  const content = normalize(form.content)

  if (!title) return '请填写日记标题'
  if (title.length > DIARY_TITLE_MAX) return `标题不能超过 ${DIARY_TITLE_MAX} 个字`
  if (!content) return '请填写日记正文'
  if (content.length > DIARY_CONTENT_MAX) return `正文不能超过 ${DIARY_CONTENT_MAX} 个字`

  return ''
}

/** 归一化表单：去首尾空格、统一换行、补默认值 */
export function normalizeDiaryForm(form = {}) {
  return {
    title: normalize(form.title),
    content: normalize(form.content).replace(/\r\n/g, '\n'),
    mood: form.mood || 'calm',
    isFavorite: Boolean(form.isFavorite),
  }
}

function normalize(value) {
  return typeof value === 'string' ? value.trim() : ''
}
