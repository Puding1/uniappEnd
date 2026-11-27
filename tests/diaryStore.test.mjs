import test from 'node:test'
import assert from 'node:assert/strict'
import {
  computeStats,
  createDocId,
  filterDocs,
  matchKeyword,
  paginateDocs,
  removeDocById,
  sortDocs,
  updateDocById,
} from '../utils/diaryStore.js'

const DOCS = [
  { _id: '1', title: '午后咖啡', content: '图书馆靠窗', mood: 'calm', isFavorite: false, createdAt: 300 },
  { _id: '2', title: '雨天', content: '没带伞 Coffee', mood: 'sad', isFavorite: true, createdAt: 100 },
  { _id: '3', title: '晴', content: '散步', mood: 'happy', isFavorite: true, createdAt: 200 },
]

test('matchKeyword 同时匹配标题与正文且忽略大小写', () => {
  assert.equal(matchKeyword(DOCS[1], 'coffee'), true)
  assert.equal(matchKeyword(DOCS[1], '雨天'), true)
  assert.equal(matchKeyword(DOCS[1], '图书馆'), false)
  assert.equal(matchKeyword(DOCS[1], '  '), true)
})

test('matchKeyword 对正则元字符按字面量处理', () => {
  const doc = { title: 'a(b)', content: '' }
  assert.equal(matchKeyword(doc, '(b)'), true)
  assert.equal(matchKeyword(doc, 'a(b'), true)
})

test('filterDocs 组合心情与收藏条件', () => {
  assert.equal(filterDocs(DOCS, { mood: 'happy' }).length, 1)
  assert.equal(filterDocs(DOCS, { favoriteOnly: true }).length, 2)
  assert.equal(filterDocs(DOCS, { mood: 'sad', favoriteOnly: true }).length, 1)
  assert.equal(filterDocs(DOCS, { keyword: '咖啡' }).length, 1)
})

test('filterDocs 忽略空值与脏数据', () => {
  assert.equal(filterDocs(null).length, 0)
  assert.equal(filterDocs([null, DOCS[0]]).length, 1)
})

test('sortDocs 按创建时间倒序且不修改入参', () => {
  const sorted = sortDocs(DOCS)
  assert.deepEqual(
    sorted.map((d) => d._id),
    ['1', '3', '2']
  )
  assert.equal(DOCS[0]._id, '1')
})

test('paginateDocs 支持分页与越界', () => {
  const sorted = sortDocs(DOCS)
  assert.equal(paginateDocs(sorted, 0, 2).length, 2)
  assert.equal(paginateDocs(sorted, 2, 2).length, 1)
  assert.equal(paginateDocs(sorted, 10, 2).length, 0)
})

test('createDocId 同毫秒内不重复', () => {
  const a = createDocId(1700000000000, () => 0.1)
  const b = createDocId(1700000000000, () => 0.9)
  assert.notEqual(a, b)
})

test('updateDocById 与 removeDocById 返回新数组', () => {
  const updated = updateDocById(DOCS, '2', { isFavorite: false })
  assert.equal(updated.find((d) => d._id === '2').isFavorite, false)
  assert.equal(DOCS[1].isFavorite, true)

  const removed = removeDocById(DOCS, '2')
  assert.equal(removed.length, 2)
  assert.equal(DOCS.length, 3)
})

test('computeStats 统计总数、收藏与近 7 天', () => {
  const now = 1000 * 60 * 60 * 24 * 10
  const docs = [
    { _id: 'a', isFavorite: true, createdAt: now - 1000 },
    { _id: 'b', isFavorite: false, createdAt: now - 1000 * 60 * 60 * 24 * 9 },
    { _id: 'c', isFavorite: true, createdAt: now - 1000 * 60 * 60 * 24 * 2 },
  ]
  const result = computeStats(docs, now)

  assert.deepEqual(result, { total: 3, favorites: 2, weekly: 2 })
})

test('computeStats 对空输入返回零值', () => {
  assert.deepEqual(computeStats(null), { total: 0, favorites: 0, weekly: 0 })
})
