/**
 * 心情枚举：日记表单、列表筛选、详情展示共用。
 * value 写入云数据库，label 用于展示，emoji 用于轻量图标。
 */
export const MOODS = [
  { value: 'happy', label: '开心', emoji: '😄', color: '#e8a13a' },
  { value: 'calm', label: '平静', emoji: '🙂', color: '#3f9c6b' },
  { value: 'tired', label: '疲惫', emoji: '😪', color: '#7b8fa8' },
  { value: 'sad', label: '难过', emoji: '😔', color: '#6b7fa3' },
  { value: 'angry', label: '烦躁', emoji: '😤', color: '#d7564f' },
]

export const DEFAULT_MOOD = 'calm'

const MOOD_MAP = MOODS.reduce((acc, item) => {
  acc[item.value] = item
  return acc
}, {})

export function getMood(value) {
  return MOOD_MAP[value] || MOOD_MAP[DEFAULT_MOOD]
}
