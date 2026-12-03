import test from 'node:test'
import assert from 'node:assert/strict'
import {
  describeFilters,
  escapeRegExp,
  normalizeQueryParams,
  toDiaryList,
  toDiaryView,
} from '../utils/diaryQuery.js'

test('normalizeQueryParams 去空格并计算 skip', () => {
  const result = normalizeQueryParams({ keyword: '  天气 ', page: 2, pageSize: 5 })

  assert.equal(result.keyword, '天气')
  assert.equal(result.page, 2)
  assert.equal(result.skip, 10)
  assert.equal(result.hasFilter, true)
})

test('normalizeQueryParams 过滤非法心情与负数页码', () => {
  const result = normalizeQueryParams({ mood: 'unknown', page: -3, pageSize: -1 })

  assert.equal(result.mood, '')
  assert.equal(result.page, 0)
  assert.equal(result.skip, 0)
  assert.ok(result.pageSize >= 1)
})

test('normalizeQueryParams 限制关键词长度与分页上限', () => {
  const result = normalizeQueryParams({ keyword: 'a'.repeat(120), pageSize: 999 })

  assert.equal(result.keyword.length, 50)
  assert.equal(result.pageSize, 50)
})

test('normalizeQueryParams 无筛选时 hasFilter 为 false', () => {
  assert.equal(normalizeQueryParams().hasFilter, false)
  assert.equal(normalizeQueryParams({ keyword: '   ' }).hasFilter, false)
})

test('escapeRegExp 转义正则元字符', () => {
  assert.equal(escapeRegExp('a.b*c'), 'a\\.b\\*c')
  assert.equal(escapeRegExp('(x)[y]'), '\\(x\\)\\[y\\]')
  assert.equal(escapeRegExp(null), '')
})

test('describeFilters 拼接已选条件', () => {
  assert.equal(describeFilters({}), '')
  assert.equal(describeFilters({ keyword: '咖啡' }), '关键词「咖啡」')
  assert.equal(
    describeFilters({ keyword: '咖啡', mood: 'happy', favoriteOnly: true }),
    '关键词「咖啡」、心情「开心」、仅收藏'
  )
})

test('toDiaryView 生成列表视图模型', () => {
  const now = new Date(2026, 10, 26, 12, 0, 0).getTime()
  const view = toDiaryView(
    {
      _id: 'abc123',
      title: '午后',
      content: '第一行\n第二行  有多余空格',
      mood: 'happy',
      isFavorite: 1,
      weather: { city: '广州', weatherCode: 61, temperature: 17.4 },
      createdAt: now - 60 * 1000,
    },
    now
  )

  assert.equal(view.id, 'abc123')
  assert.equal(view.moodLabel, '开心')
  assert.equal(view.moodEmoji, '😄')
  assert.equal(view.moodIcon, '/static/illustrations/mood-happy.png')
  assert.equal(view.almanac.day, '26')
  assert.equal(view.summary, '第一行 第二行 有多余空格')
  assert.equal(view.isFavorite, true)
  assert.equal(view.weather.label, '雨')
  assert.equal(view.weather.artwork, '/static/illustrations/weather-rain.jpg')
  assert.equal(view.timeText, '1 分钟前')
})

test('toDiaryView 对缺失字段与未知心情安全降级', () => {
  const view = toDiaryView({ _id: 'x' })

  assert.equal(view.title, '无标题')
  assert.equal(view.content, '')
  assert.equal(view.mood, 'calm')
  assert.equal(view.weather, null)
  assert.equal(view.timeText, '')
})

test('toDiaryView 天气码缺失时不给 label', () => {
  const view = toDiaryView({ _id: 'x', title: 't', weather: { city: '广州' } })
  assert.equal(view.weather.city, '广州')
  assert.equal(view.weather.weatherCode, null)
  assert.equal(view.weather.label, '')
})

test('toDiaryList 过滤空文档', () => {
  assert.equal(toDiaryList([{ _id: 'a', title: 't' }, null]).length, 1)
  assert.deepEqual(toDiaryList(undefined), [])
})
