/**
 * WMO Weather interpretation codes → 中文描述与 emoji。
 * 参考 Open-Meteo 文档：https://open-meteo.com/en/docs
 */
const WMO_TABLE = [
  { codes: [0], label: '晴', emoji: '☀️', group: 'clear' },
  { codes: [1], label: '晴间多云', emoji: '🌤️', group: 'clear' },
  { codes: [2], label: '多云', emoji: '⛅', group: 'cloudy' },
  { codes: [3], label: '阴', emoji: '☁️', group: 'cloudy' },
  { codes: [45, 48], label: '雾', emoji: '🌫️', group: 'fog' },
  { codes: [51, 53, 55, 56, 57], label: '毛毛雨', emoji: '🌦️', group: 'rain' },
  { codes: [61, 63, 65, 66, 67], label: '雨', emoji: '🌧️', group: 'rain' },
  { codes: [71, 73, 75, 77], label: '雪', emoji: '🌨️', group: 'snow' },
  { codes: [80, 81, 82], label: '阵雨', emoji: '🌦️', group: 'rain' },
  { codes: [85, 86], label: '阵雪', emoji: '🌨️', group: 'snow' },
  { codes: [95], label: '雷阵雨', emoji: '⛈️', group: 'storm' },
  { codes: [96, 99], label: '雷雨伴冰雹', emoji: '⛈️', group: 'storm' },
]

const UNKNOWN = { label: '未知', emoji: '🌡️', group: 'unknown' }

export function getWeatherMeta(code) {
  // null / undefined / 空串会被 Number() 转成 0，必须先排除，否则会被误判为「晴」
  if (typeof code !== 'number' && (typeof code !== 'string' || !code.trim())) {
    return { ...UNKNOWN }
  }

  const numeric = Number(code)
  if (!Number.isFinite(numeric)) return { ...UNKNOWN }

  const hit = WMO_TABLE.find((row) => row.codes.includes(numeric))
  return hit ? { label: hit.label, emoji: hit.emoji, group: hit.group } : { ...UNKNOWN }
}

export function getWeatherLabel(code) {
  return getWeatherMeta(code).label
}

export function getWeatherEmoji(code) {
  return getWeatherMeta(code).emoji
}

/** 天气码所属分组，用于给卡片选择渐变背景 */
export function getWeatherGroup(code) {
  return getWeatherMeta(code).group
}
