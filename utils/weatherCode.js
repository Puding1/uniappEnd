/**
 * WMO Weather interpretation codes → 中文描述、手绘窗景插画与分组。
 * 参考 Open-Meteo 文档：https://open-meteo.com/en/docs
 */
const GROUP_ARTWORK = {
  clear: '/static/illustrations/weather-clear.jpg',
  cloudy: '/static/illustrations/weather-cloudy.jpg',
  fog: '/static/illustrations/weather-cloudy.jpg',
  rain: '/static/illustrations/weather-rain.jpg',
  snow: '/static/illustrations/weather-snow.jpg',
  storm: '/static/illustrations/weather-storm.jpg',
  unknown: '/static/illustrations/weather-cloudy.jpg',
}

const GROUP_NOTE = {
  clear: '日光清朗，宜记下此刻光景',
  cloudy: '云层微敛，天色温和',
  fog: '薄雾轻笼，远景微茫',
  rain: '窗外落雨，宜静坐提笔',
  snow: '落雪无声，纸页生温',
  storm: '风雷翻涌，宜安坐室内',
  unknown: '抬头看看此刻的天空',
}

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
    return {
      ...UNKNOWN,
      artwork: GROUP_ARTWORK.unknown,
      note: GROUP_NOTE.unknown,
    }
  }

  const numeric = Number(code)
  if (!Number.isFinite(numeric)) {
    return {
      ...UNKNOWN,
      artwork: GROUP_ARTWORK.unknown,
      note: GROUP_NOTE.unknown,
    }
  }

  const hit = WMO_TABLE.find((row) => row.codes.includes(numeric))
  if (!hit) {
    return {
      ...UNKNOWN,
      artwork: GROUP_ARTWORK.unknown,
      note: GROUP_NOTE.unknown,
    }
  }

  return {
    label: hit.label,
    emoji: hit.emoji,
    group: hit.group,
    artwork: GROUP_ARTWORK[hit.group] || GROUP_ARTWORK.unknown,
    note: GROUP_NOTE[hit.group] || GROUP_NOTE.unknown,
  }
}

export function getWeatherLabel(code) {
  return getWeatherMeta(code).label
}

export function getWeatherEmoji(code) {
  return getWeatherMeta(code).emoji
}

/** 天气码所属分组，用于匹配窗景插画与色调 */
export function getWeatherGroup(code) {
  return getWeatherMeta(code).group
}

/** 天气码对应的手绘窗景明信片插画路径 */
export function getWeatherArtwork(code) {
  return getWeatherMeta(code).artwork
}

/** 天气码对应的短句批注 */
export function getWeatherNote(code) {
  return getWeatherMeta(code).note
}
