import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatAlmanacDate,
  formatClock,
  formatDate,
  formatDateTime,
  formatRelative,
} from '../utils/format.js'

test('formatClock 从 ISO 字符串提取时分', () => {
  assert.equal(formatClock('2026-11-26T05:30'), '05:30')
  assert.equal(formatClock('bad'), '')
  assert.equal(formatClock(undefined), '')
})

test('formatDateTime 输出 YYYY-MM-DD HH:mm 并补零', () => {
  const date = new Date(2026, 0, 5, 7, 8)
  assert.equal(formatDateTime(date), '2026-01-05 07:08')
})

test('formatDate 输出 YYYY-MM-DD', () => {
  assert.equal(formatDate(new Date(2026, 10, 26)), '2026-11-26')
  assert.equal(formatDate(''), '')
})

test('formatRelative 覆盖刚刚/分钟/小时/昨天/日期分支', () => {
  const now = new Date(2026, 10, 26, 12, 0, 0)

  assert.equal(formatRelative(new Date(2026, 10, 26, 11, 59, 30), now), '刚刚')
  assert.equal(formatRelative(new Date(2026, 10, 26, 11, 30, 0), now), '30 分钟前')
  assert.equal(formatRelative(new Date(2026, 10, 26, 9, 0, 0), now), '3 小时前')
  assert.equal(formatRelative(new Date(2026, 10, 25, 9, 0, 0), now), '昨天')
  assert.equal(formatRelative(new Date(2026, 10, 20, 8, 5, 0), now), '11-20 08:05')
})

test('formatRelative 对秒级与毫秒级时间戳都能解析', () => {
  const now = new Date(2026, 10, 26, 12, 0, 0)
  const seconds = Math.floor(now.getTime() / 1000) - 120
  assert.equal(formatRelative(seconds, now), '2 分钟前')

  const millis = now.getTime() - 3 * 60 * 60 * 1000
  assert.equal(formatRelative(millis, now), '3 小时前')
})

test('formatRelative 未来时间退化为绝对时间', () => {
  const now = new Date(2026, 10, 26, 12, 0, 0)
  assert.equal(formatRelative(new Date(2026, 10, 26, 13, 30, 0), now), '2026-11-26 13:30')
})

test('formatAlmanacDate 生成台历日期字段并对非法值安全降级', () => {
  const almanac = formatAlmanacDate(new Date(2026, 11, 3, 9, 0, 0))
  assert.equal(almanac.day, '03')
  assert.equal(almanac.monthNum, '12月')
  assert.equal(almanac.monthText, '十二月')
  assert.equal(almanac.weekday, '周四')
  assert.equal(almanac.yearMonth, '2026.12')

  assert.equal(formatAlmanacDate('').day, '--')
})
