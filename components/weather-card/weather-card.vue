<script setup>
import { computed } from 'vue'
import { getWeatherEmoji, getWeatherGroup, getWeatherLabel } from '@/utils/weatherCode.js'

const props = defineProps({
  weather: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['refresh', 'pick-city'])

const emoji = computed(() => (props.weather ? getWeatherEmoji(props.weather.weatherCode) : '🌡️'))
const label = computed(() => (props.weather ? getWeatherLabel(props.weather.weatherCode) : ''))
const temperature = computed(() => {
  const value = props.weather?.temperature
  return Number.isFinite(value) ? Math.round(value) : '--'
})
const groupClass = computed(() =>
  props.weather
    ? `weather-card--${getWeatherGroup(props.weather.weatherCode)}`
    : 'weather-card--unknown'
)

/** 无数据时区分「加载中」与「已失败」，避免失败后仍显示「定位中…」 */
const cityText = computed(() => {
  if (props.weather?.city) return props.weather.city
  if (props.error) return '天气不可用'
  return '定位中…'
})

const metaList = computed(() => {
  const data = props.weather
  if (!data) return []

  return [
    { key: 'feels', label: '体感', value: formatValue(data.apparentTemperature, '°') },
    { key: 'humidity', label: '湿度', value: formatValue(data.humidity, '%') },
    { key: 'wind', label: '风速', value: formatValue(data.windSpeed, ' km/h') },
  ]
})

const dailyList = computed(() => props.weather?.daily ?? [])

function formatValue(value, suffix) {
  return Number.isFinite(value) ? `${Math.round(value)}${suffix}` : '--'
}

function dayLabel(dateString, index) {
  if (index === 0) return '今天'
  if (index === 1) return '明天'
  const parts = String(dateString || '').split('-')
  return parts.length === 3 ? `${Number(parts[1])}/${Number(parts[2])}` : `第 ${index + 1} 天`
}
</script>

<template>
  <view :class="['weather-card', groupClass, compact ? 'weather-card--compact' : '']">
    <view class="weather-card__head">
      <view class="weather-card__city" @click="emit('pick-city')">
        <uni-icons type="location-filled" size="16" color="#ffffff" />
        <text class="weather-card__city-name">{{ cityText }}</text>
        <uni-icons type="bottom" size="12" color="#ffffff" />
      </view>

      <view class="weather-card__actions">
        <uni-icons
          :class="['weather-card__refresh', loading ? 'is-spinning' : '']"
          type="refreshempty"
          size="18"
          color="#ffffff"
          @click="emit('refresh')"
        />
        <text v-if="weather?.clock" class="weather-card__time">{{ weather.clock }} 更新</text>
      </view>
    </view>

    <view v-if="loading && !weather" class="weather-card__placeholder">
      <text class="weather-card__placeholder-text">正在获取天气…</text>
    </view>

    <view v-else-if="error && !weather" class="weather-card__error">
      <text class="weather-card__error-text">{{ error }}</text>
      <view class="weather-card__retry" @click="emit('refresh')">
        <text class="weather-card__retry-text">重试</text>
      </view>
    </view>

    <view v-else class="weather-card__body">
      <view class="weather-card__main">
        <text class="weather-card__emoji">{{ emoji }}</text>
        <view class="weather-card__temp-wrap">
          <text class="weather-card__temp">{{ temperature }}</text>
          <text class="weather-card__unit">°C</text>
        </view>
      </view>
      <text class="weather-card__label">{{ label }}</text>

      <view class="weather-card__meta">
        <view v-for="item in metaList" :key="item.key" class="weather-card__meta-item">
          <text class="weather-card__meta-label">{{ item.label }}</text>
          <text class="weather-card__meta-value">{{ item.value }}</text>
        </view>
      </view>
    </view>

    <view v-if="!compact && dailyList.length" class="weather-card__daily">
      <view v-for="(day, index) in dailyList" :key="day.date" class="weather-card__daily-item">
        <text class="weather-card__daily-day">{{ dayLabel(day.date, index) }}</text>
        <text class="weather-card__daily-emoji">{{ getWeatherEmoji(day.weatherCode) }}</text>
        <text class="weather-card__daily-temp">
          {{ Math.round(day.max ?? 0) }}° / {{ Math.round(day.min ?? 0) }}°
        </text>
      </view>
    </view>

    <view v-if="weather?.degradedReason" class="weather-card__notice">
      <uni-icons type="info" size="12" color="#ffffff" />
      <text class="weather-card__notice-text">
        {{ weather.degradedReason }}，展示备选城市天气
      </text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.weather-card {
  position: relative;
  padding: $dm-space-lg;
  border-radius: $dm-radius-lg;
  color: #ffffff;
  background: linear-gradient(135deg, #e8734a 0%, #f0a24d 100%);
  box-shadow: 0 16rpx 40rpx rgba(232, 115, 74, 0.25);

  &--clear {
    background: linear-gradient(135deg, #e8734a 0%, #f4b04c 100%);
  }

  &--cloudy {
    background: linear-gradient(135deg, #6b7fa3 0%, #96a7c4 100%);
  }

  &--fog {
    background: linear-gradient(135deg, #7d8794 0%, #a9b2bd 100%);
  }

  &--rain {
    background: linear-gradient(135deg, #4a6fa5 0%, #6f92c4 100%);
  }

  &--snow {
    background: linear-gradient(135deg, #5d87b5 0%, #93b8d8 100%);
  }

  &--storm {
    background: linear-gradient(135deg, #4b4f63 0%, #6f7590 100%);
  }

  &--unknown {
    background: linear-gradient(135deg, #8d8d8d 0%, #b0b0b0 100%);
  }

  &--compact {
    padding: $dm-space-md $dm-space-lg;
  }
}

.weather-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.weather-card__city {
  display: flex;
  align-items: center;
}

.weather-card__city-name {
  font-size: 28rpx;
  font-weight: 600;
  margin: 0 8rpx;
}

.weather-card__actions {
  display: flex;
  align-items: center;
}

.weather-card__time {
  font-size: 20rpx;
  opacity: 0.85;
  margin-left: $dm-space-sm;
}

.weather-card__refresh.is-spinning {
  animation: dm-spin 1s linear infinite;
}

@keyframes dm-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.weather-card__placeholder,
.weather-card__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: $dm-space-lg 0 $dm-space-sm;
}

.weather-card__placeholder-text,
.weather-card__error-text {
  font-size: 26rpx;
  opacity: 0.9;
}

.weather-card__retry {
  margin-top: $dm-space-sm;
  padding: 8rpx 24rpx;
  border-radius: 999rpx;
  background-color: rgba(255, 255, 255, 0.22);
}

.weather-card__retry-text {
  font-size: 22rpx;
  color: #ffffff;
}

.weather-card__body {
  padding-top: $dm-space-md;
}

.weather-card__main {
  display: flex;
  align-items: center;
}

.weather-card__emoji {
  font-size: 68rpx;
  line-height: 1;
  margin-right: $dm-space-md;
}

.weather-card__temp-wrap {
  display: flex;
  align-items: flex-start;
}

.weather-card__temp {
  font-size: 84rpx;
  font-weight: 300;
  line-height: 1;
}

.weather-card__unit {
  font-size: 28rpx;
  margin-top: 10rpx;
  margin-left: 4rpx;
}

.weather-card__label {
  display: block;
  margin-top: 6rpx;
  font-size: 26rpx;
  opacity: 0.92;
}

.weather-card__meta {
  display: flex;
  margin-top: $dm-space-md;
}

.weather-card__meta-item {
  display: flex;
  flex-direction: column;
  margin-right: $dm-space-xl;
}

.weather-card__meta-label {
  font-size: 20rpx;
  opacity: 0.75;
}

.weather-card__meta-value {
  font-size: 26rpx;
  font-weight: 600;
}

.weather-card__daily {
  display: flex;
  justify-content: space-between;
  margin-top: $dm-space-lg;
  padding-top: $dm-space-md;
  border-top: 1rpx solid rgba(255, 255, 255, 0.25);
}

.weather-card__daily-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.weather-card__daily-day {
  font-size: 20rpx;
  opacity: 0.8;
}

.weather-card__daily-emoji {
  font-size: 32rpx;
  margin: 4rpx 0;
}

.weather-card__daily-temp {
  font-size: 22rpx;
}

.weather-card__notice {
  display: flex;
  align-items: center;
  margin-top: $dm-space-md;
  padding-top: $dm-space-sm;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.weather-card__notice-text {
  font-size: 20rpx;
  opacity: 0.85;
  margin-left: 8rpx;
}
</style>
