import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeDiaryForm, validateDiaryForm } from '../utils/validator.js'
import { DIARY_TITLE_MAX } from '../constants/diary.js'

test('标题与正文都有效时校验通过', () => {
  assert.equal(validateDiaryForm({ title: '今天', content: '天气不错' }), '')
})

test('标题为空或仅空白时被拦截', () => {
  assert.equal(validateDiaryForm({ title: '   ', content: '正文' }), '请填写日记标题')
  assert.equal(validateDiaryForm({ content: '正文' }), '请填写日记标题')
})

test('正文为空时被拦截', () => {
  assert.equal(validateDiaryForm({ title: '标题' }), '请填写日记正文')
})

test('标题超长被拦截，恰好等于上限时通过', () => {
  const okTitle = 'a'.repeat(DIARY_TITLE_MAX)
  const tooLong = 'a'.repeat(DIARY_TITLE_MAX + 1)

  assert.equal(validateDiaryForm({ title: okTitle, content: '正文' }), '')
  assert.match(validateDiaryForm({ title: tooLong, content: '正文' }), /不能超过/)
})

test('正文超长被拦截', () => {
  const tooLong = 'a'.repeat(2001)
  assert.match(validateDiaryForm({ title: '标题', content: tooLong }), /正文不能超过/)
})

test('normalizeDiaryForm 去空格、统一换行并补齐默认值', () => {
  const result = normalizeDiaryForm({ title: '  标题  ', content: '第一行\r\n第二行' })

  assert.deepEqual(result, {
    title: '标题',
    content: '第一行\n第二行',
    mood: 'calm',
    isFavorite: false,
  })
})

test('normalizeDiaryForm 保留已有心情与收藏状态', () => {
  const result = normalizeDiaryForm({ title: 't', content: 'c', mood: 'happy', isFavorite: 1 })
  assert.equal(result.mood, 'happy')
  assert.equal(result.isFavorite, true)
})
