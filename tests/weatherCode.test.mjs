import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getWeatherEmoji,
  getWeatherGroup,
  getWeatherLabel,
  getWeatherMeta,
} from '../utils/weatherCode.js'

test('天气码 0 映射为晴', () => {
  assert.equal(getWeatherLabel(0), '晴')
  assert.equal(getWeatherEmoji(0), '☀️')
  assert.equal(getWeatherGroup(0), 'clear')
})

test('天气码支持字符串输入', () => {
  assert.equal(getWeatherLabel('3'), '阴')
  assert.equal(getWeatherLabel('61'), '雨')
})

test('雨、雪、雷暴分组正确', () => {
  assert.equal(getWeatherGroup(55), 'rain')
  assert.equal(getWeatherGroup(73), 'snow')
  assert.equal(getWeatherGroup(95), 'storm')
  assert.equal(getWeatherGroup(45), 'fog')
})

test('未知或非法天气码返回未知元数据且不抛错', () => {
  for (const code of [undefined, null, 'abc', NaN, 1234]) {
    const meta = getWeatherMeta(code)
    assert.equal(meta.label, '未知')
    assert.equal(meta.group, 'unknown')
  }
})

test('getWeatherMeta 返回副本，调用方修改不影响映射表', () => {
  const meta = getWeatherMeta(0)
  meta.label = '被污染'
  assert.equal(getWeatherLabel(0), '晴')
})
