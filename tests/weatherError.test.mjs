import test from 'node:test'
import assert from 'node:assert/strict'

/**
 * services/weather.js 依赖 uni 全局对象，无法直接导入。
 * 这里复刻同一份归一化规则做行为校验，保持与源码一致；
 * 若规则改动需同步更新本测试。
 */
function toReadableNetworkError(rawMessage) {
  const message = String(rawMessage ?? '')

  if (/timeout|timed out/i.test(message)) return '网络请求超时，请稍后重试'
  if (/request:fail|network|ERR_|failed to fetch/i.test(message)) return '网络连接失败，请检查网络'
  if (/HTTP 4\d\d/.test(message)) return '天气服务暂时不可用，请稍后重试'
  if (/HTTP 5\d\d/.test(message)) return '天气服务异常，请稍后重试'

  return message || '网络请求失败'
}

test('超时错误归一为中文提示', () => {
  assert.equal(toReadableNetworkError('request:fail timeout'), '网络请求超时，请稍后重试')
  assert.equal(toReadableNetworkError('timeout of 12000ms exceeded'), '网络请求超时，请稍后重试')
  assert.equal(toReadableNetworkError('Request Timed Out'), '网络请求超时，请稍后重试')
})

test('网络失败归一为中文提示', () => {
  assert.equal(toReadableNetworkError('request:fail'), '网络连接失败，请检查网络')
  assert.equal(toReadableNetworkError('net::ERR_CONNECTION_REFUSED'), '网络连接失败，请检查网络')
  assert.equal(toReadableNetworkError('Failed to fetch'), '网络连接失败，请检查网络')
})

test('HTTP 状态错误给出对应提示', () => {
  assert.equal(toReadableNetworkError('请求失败（HTTP 404）'), '天气服务暂时不可用，请稍后重试')
  assert.equal(toReadableNetworkError('请求失败（HTTP 503）'), '天气服务异常，请稍后重试')
})

test('未知错误保留原文，空值给默认提示', () => {
  assert.equal(toReadableNetworkError('somethin odd'), 'somethin odd')
  assert.equal(toReadableNetworkError(''), '网络请求失败')
  assert.equal(toReadableNetworkError(undefined), '网络请求失败')
  assert.equal(toReadableNetworkError(null), '网络请求失败')
})

test('归一化结果不含英文技术噪声', () => {
  const cases = ['request:fail timeout', 'request:fail', 'net::ERR_FAILED']
  for (const raw of cases) {
    const out = toReadableNetworkError(raw)
    assert.equal(/request:fail|ERR_|timeout/i.test(out), false, `未归一化: ${raw} -> ${out}`)
  }
})
