import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildGeocodeUrl,
  buildReverseGeocodeUrl,
  buildWeatherUrl,
  parseGeocodeResults,
  parseReverseGeocode,
  parseWeatherResponse,
} from '../utils/weatherApi.js'

test('buildWeatherUrl 包含经纬度、当前天气字段与时区参数', () => {
  const url = buildWeatherUrl({ latitude: 23.11667, longitude: 113.25 })

  assert.match(url, /^https:\/\/api\.open-meteo\.com\/v1\/forecast\?/)
  assert.match(url, /latitude=23\.1167/)
  assert.match(url, /longitude=113\.2500/)
  assert.match(url, /current=temperature_2m/)
  assert.match(url, /timezone=auto/)
})

test('buildWeatherUrl 对非法经纬度不产生 NaN', () => {
  const url = buildWeatherUrl({ latitude: undefined, longitude: 'abc' })
  assert.equal(url.includes('NaN'), false)
})

test('buildGeocodeUrl 正确编码中文城市名', () => {
  const url = buildGeocodeUrl('  广州 ')
  assert.match(url, /name=%E5%B9%BF%E5%B7%9E/)
  assert.match(url, /language=zh/)
})

test('buildReverseGeocodeUrl 指定中文返回', () => {
  const url = buildReverseGeocodeUrl({ latitude: 23.13, longitude: 113.26 })
  assert.match(url, /localityLanguage=zh/)
  assert.match(url, /latitude=23\.1300/)
})

test('parseWeatherResponse 解析当前天气与三日预报', () => {
  const result = parseWeatherResponse({
    current: {
      time: '2026-11-26T10:30',
      temperature_2m: 16.1,
      relative_humidity_2m: 66,
      apparent_temperature: 15.3,
      is_day: 1,
      weather_code: 3,
      wind_speed_10m: 4.5,
    },
    daily: {
      time: ['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'],
      weather_code: [55, 1, 3, 61],
      temperature_2m_max: [19.5, 24.1, 24.7, 21.2],
      temperature_2m_min: [12.5, 14.3, 15.8, 13.4],
    },
  })

  assert.equal(result.temperature, 16.1)
  assert.equal(result.humidity, 66)
  assert.equal(result.weatherCode, 3)
  assert.equal(result.isDay, true)
  assert.equal(result.clock, '10:30')
  assert.equal(result.daily.length, 3)
  assert.deepEqual(result.daily[0], {
    date: '2026-11-26',
    weatherCode: 55,
    max: 19.5,
    min: 12.5,
  })
})

test('parseWeatherResponse 缺失 current 时返回 null', () => {
  assert.equal(parseWeatherResponse(null), null)
  assert.equal(parseWeatherResponse({}), null)
  assert.equal(parseWeatherResponse({ current: 'x' }), null)
})

test('parseWeatherResponse 缺失字段降级为 null 而不是抛错', () => {
  const result = parseWeatherResponse({ current: { time: '2026-11-26T08:00' } })

  assert.equal(result.temperature, null)
  assert.equal(result.humidity, null)
  assert.equal(result.weatherCode, null)
  assert.equal(result.isDay, false)
  assert.deepEqual(result.daily, [])
})

test('parseReverseGeocode 逐级兜底 city / locality / subdivision', () => {
  assert.equal(parseReverseGeocode({ city: '广州市', locality: '越秀区' }), '广州市')
  assert.equal(parseReverseGeocode({ city: '', locality: '越秀区' }), '越秀区')
  assert.equal(parseReverseGeocode({ principalSubdivision: '广东省' }), '广东省')
  assert.equal(parseReverseGeocode({}), '')
  assert.equal(parseReverseGeocode(null), '')
})

test('parseGeocodeResults 过滤非法坐标并保留展示字段', () => {
  const result = parseGeocodeResults({
    results: [
      { name: '广州', latitude: '23.11667', longitude: '113.25', admin1: '广东', country: '中国' },
      { name: '非法', latitude: null, longitude: null },
    ],
  })

  assert.equal(result.length, 1)
  assert.deepEqual(result[0], {
    name: '广州',
    latitude: 23.11667,
    longitude: 113.25,
    admin1: '广东',
    country: '中国',
  })
})

test('parseGeocodeResults 无结果时返回空数组', () => {
  assert.deepEqual(parseGeocodeResults(undefined), [])
  assert.deepEqual(parseGeocodeResults({}), [])
})
