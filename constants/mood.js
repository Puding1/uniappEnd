/**
 * 心情枚举：日记表单、列表筛选、详情展示共用。
 * value 写入云数据库，icon 指向手绘水彩植物/器物印章插画，保留 emoji 兼容既有测试。
 */
export const MOODS = [
  {
    value: 'happy',
    label: '开心',
    note: '晴朗雀跃',
    emoji: '😄',
    color: '#b87624',
    icon: '/static/illustrations/mood-happy.png',
  },
  {
    value: 'calm',
    label: '平静',
    note: '安然自若',
    emoji: '🙂',
    color: '#4a7c59',
    icon: '/static/illustrations/mood-calm.png',
  },
  {
    value: 'tired',
    label: '疲惫',
    note: '倦意微沉',
    emoji: '😪',
    color: '#766a7d',
    icon: '/static/illustrations/mood-tired.png',
  },
  {
    value: 'sad',
    label: '难过',
    note: '低回微雨',
    emoji: '😔',
    color: '#52708a',
    icon: '/static/illustrations/mood-sad.png',
  },
  {
    value: 'angry',
    label: '烦躁',
    note: '心绪纷乱',
    emoji: '😤',
    color: '#b54c3d',
    icon: '/static/illustrations/mood-angry.png',
  },
]

export const DEFAULT_MOOD = 'calm'

const MOOD_MAP = MOODS.reduce((acc, item) => {
  acc[item.value] = item
  return acc
}, {})

export function getMood(value) {
  return MOOD_MAP[value] || MOOD_MAP[DEFAULT_MOOD]
}
