const pad = (value) => String(value).padStart(2, '0')

const CN_MONTHS = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月',
]

const CN_WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

/** 'YYYY-MM-DDTHH:mm' → 'HH:mm'，非法输入返回空串 */
export function formatClock(isoString) {
  if (typeof isoString !== 'string') return ''
  const match = isoString.match(/T(\d{2}):(\d{2})/)
  return match ? `${match[1]}:${match[2]}` : ''
}

/** Date | number | ISO 字符串 → 'YYYY-MM-DD HH:mm' */
export function formatDateTime(input) {
  const date = toDate(input)
  if (!date) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

/** Date | number | ISO 字符串 → 'YYYY-MM-DD' */
export function formatDate(input) {
  const date = toDate(input)
  if (!date) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 日历页签结构：用于首页台历抬头与手记卡片左侧日期栏 */
export function formatAlmanacDate(input) {
  const date = toDate(input)
  if (!date) {
    return { day: '--', monthNum: '--', monthText: '', weekday: '', yearMonth: '' }
  }
  const monthIndex = date.getMonth()
  return {
    day: pad(date.getDate()),
    monthNum: `${monthIndex + 1}月`,
    monthText: CN_MONTHS[monthIndex] || '',
    weekday: CN_WEEKDAYS[date.getDay()] || '',
    yearMonth: `${date.getFullYear()}.${pad(monthIndex + 1)}`,
  }
}

/** 相对时间：刚刚 / N 分钟前 / N 小时前 / 昨天 / 'MM-DD HH:mm' */
export function formatRelative(input, now = Date.now()) {
  const date = toDate(input)
  if (!date) return ''

  const base = toDate(now) || new Date()
  const diff = base.getTime() - date.getTime()
  if (diff < 0) return formatDateTime(date)

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`
  if (diff < day * 2 && date.getDate() !== base.getDate()) return '昨天'
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`
}

/** 大于 1000 视为毫秒时间戳，其余交给 Date 解析 */
function toDate(input) {
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input
  if (typeof input === 'number') {
    const date = new Date(input > 1e11 ? input : input * 1000)
    return Number.isNaN(date.getTime()) ? null : date
  }
  if (typeof input === 'string' && input.trim()) {
    const normalized = input.includes('T') ? input : input.replace(/-/g, '/')
    const date = new Date(normalized)
    return Number.isNaN(date.getTime()) ? null : date
  }
  return null
}
