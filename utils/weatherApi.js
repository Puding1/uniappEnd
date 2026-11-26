/**
 * 天气相关纯函数：请求地址拼装与 API 响应解析。
 * 与 uni API 解耦，便于 node --test 直接验证解析与降级逻辑。
 */
import { formatClock } from './format.js'

export const WEATHER_API = 'https://api.open-meteo.com/v1/forecast'
export const GEOCODE_API = 'https://geocoding-api.open-meteo.com/v1/search'
export const REVERSE_GEOCODE_API = 'https://api.bigdatacloud.net/data/reverse-geocode-client'

export const DEFAULT_CITY = { name: '北京', latitude: 39.9042, longitude: 116.4074 }

const CURRENT_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'weather_code',
  'wind_speed_10m',
]

const DAILY_FIELDS = ['weather_code', 'temperature_2m_max', 'temperature_2m_min']

/** 拼装 Open-Meteo 当前天气 + 3 日预报请求地址 */
export function buildWeatherUrl({ latitude, longitude }) {
  const params = [
    `latitude=${round(latitude)}`,
    `longitude=${round(longitude)}`,
    `current=${CURRENT_FIELDS.join(',')}`,
    `daily=${DAILY_FIELDS.join(',')}`,
    'timezone=auto',
    'forecast_days=3',
  ]
  return `${WEATHER_API}?${params.join('&')}`
}

/** 拼装城市搜索请求地址（定位失败时兜底） */
export function buildGeocodeUrl(keyword) {
  const name = encodeURIComponent(String(keyword ?? '').trim())
  return `${GEOCODE_API}?name=${name}&count=5&language=zh&format=json`
}

/** 拼装逆地理编码请求地址（经纬度 → 城市名） */
export function buildReverseGeocodeUrl({ latitude, longitude }) {
  return `${REVERSE_GEOCODE_API}?latitude=${round(latitude)}&longitude=${round(
    longitude
  )}&localityLanguage=zh`
}

/**
 * 将 Open-Meteo 响应解析为视图模型。
 * 缺失字段返回 null，由调用方决定降级展示，避免抛错影响页面渲染。
 */
export function parseWeatherResponse(payload) {
  const current = payload?.current
  if (!current || typeof current !== 'object') return null

  return {
    temperature: toNumber(current.temperature_2m),
    apparentTemperature: toNumber(current.apparent_temperature),
    humidity: toNumber(current.relative_humidity_2m),
    windSpeed: toNumber(current.wind_speed_10m),
    weatherCode: toNumber(current.weather_code),
    isDay: current.is_day === 1 || current.is_day === '1',
    observedAt: typeof current.time === 'string' ? current.time : '',
    clock: formatClock(current.time),
    daily: parseDaily(payload?.daily),
  }
}

export function parseDaily(daily) {
  if (!daily || !Array.isArray(daily.time)) return []

  return daily.time.slice(0, 3).map((date, index) => ({
    date,
    weatherCode: toNumber(daily.weather_code?.[index]),
    max: toNumber(daily.temperature_2m_max?.[index]),
    min: toNumber(daily.temperature_2m_min?.[index]),
  }))
}

/** 逆地理编码结果 → 城市名；逐级兜底 city → locality → principalSubdivision */
export function parseReverseGeocode(payload) {
  if (!payload || typeof payload !== 'object') return ''

  const candidates = [payload.city, payload.locality, payload.principalSubdivision]
  const hit = candidates.find((item) => typeof item === 'string' && item.trim())
  return hit ? hit.trim() : ''
}

/** Open-Meteo 地理编码结果 → 候选城市列表 */
export function parseGeocodeResults(payload) {
  const results = Array.isArray(payload?.results) ? payload.results : []

  return results.filter(hasCoordinate).map((item) => ({
    name: item.name,
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
    admin1: item.admin1 || '',
    country: item.country || '',
  }))
}

/** null / 空串会被 Number() 转成 0，必须先排除，否则非法坐标会被当作有效经纬度 */
function hasCoordinate(item) {
  return [item?.latitude, item?.longitude].every(
    (value) => value !== null && value !== undefined && String(value).trim() !== ''
  ) && Number.isFinite(Number(item.latitude)) && Number.isFinite(Number(item.longitude))
}

function round(value) {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric.toFixed(4) : '0'
}

function toNumber(value) {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : null
}
