<script setup>
import { computed } from 'vue'
import {
  getWeatherArtwork,
  getWeatherGroup,
  getWeatherLabel,
  getWeatherNote,
} from '@/utils/weatherCode.js'

const props = defineProps({
  weather: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['refresh', 'pick-city'])

const artwork = computed(() =>
  props.weather ? getWeatherArtwork(props.weather.weatherCode) : getWeatherArtwork(null)
)
const label = computed(() => (props.weather ? getWeatherLabel(props.weather.weatherCode) : '天色待晓'))
const skyNote = computed(() =>
  props.weather ? getWeatherNote(props.weather.weatherCode) : '定位后将记录此刻窗外的天空'
)
const temperature = computed(() => {
  const value = props.weather?.temperature
  return Number.isFinite(value) ? Math.round(value) : '--'
})
const groupClass = computed(() =>
  props.weather
    ? `weather-card--${getWeatherGroup(props.weather.weatherCode)}`
    : 'weather-card--unknown'
)
const isFallbackState = computed(() => !props.weather && (props.loading || Boolean(props.error)))

/** 无数据时区分「加载中」与「已失败」，避免失败后仍显示「定位中…」 */
const cityText = computed(() => {
  if (props.weather?.city) return props.weather.city
  if (props.error) return '手选城市'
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
  if (index === 0) return '今日'
  if (index === 1) return '明日'
  const parts = String(dateString || '').split('-')
  return parts.length === 3 ? `${Number(parts[1])}月${Number(parts[2])}日` : `第 ${index + 1} 天`
}
</script>

<template>
  <!-- 紧凑邮戳态：写日记页顶部快照 -->
  <view v-if="compact" :class="['weather-stamp', groupClass]">
    <image class="weather-stamp__thumb" :src="artwork" mode="aspectFill" />

    <view class="weather-stamp__main" @click="emit('pick-city')">
      <view class="weather-stamp__top">
        <uni-icons type="location-filled" size="13" color="#b85038" />
        <text class="weather-stamp__city">{{ cityText }}</text>
        <text class="weather-stamp__switch">切换 ›</text>
      </view>
      <text v-if="loading && !weather" class="weather-stamp__desc">正在获取窗外天色…</text>
      <text v-else-if="error && !weather" class="weather-stamp__desc weather-stamp__desc--err">
        {{ error }}
      </text>
      <text v-else class="weather-stamp__desc">
        {{ temperature }}°C · {{ label }} · 随手记封存此刻天气
      </text>
    </view>

    <view class="weather-stamp__refresh" @click="emit('refresh')">
      <uni-icons
        :class="['weather-card__spin-icon', loading ? 'is-spinning' : '']"
        type="refreshempty"
        size="16"
        color="#766d61"
      />
    </view>
  </view>

  <!-- 完整明信片态：首页窗景画幅 -->
  <view v-else :class="['weather-card', groupClass]">
    <view class="weather-card__window">
      <image class="weather-card__art" :src="artwork" mode="aspectFill" />
      <view
        :class="['weather-card__scrim', isFallbackState ? 'weather-card__scrim--strong' : '']"
      />

      <view class="weather-card__head">
        <view class="weather-card__city" @click="emit('pick-city')">
          <uni-icons type="location-filled" size="14" color="#fbf8f1" />
          <text class="weather-card__city-name">{{ cityText }}</text>
          <uni-icons type="bottom" size="11" color="#fbf8f1" />
        </view>

        <view class="weather-card__actions" @click="emit('refresh')">
          <text v-if="weather?.clock" class="weather-card__time">{{ weather.clock }} 观测</text>
          <uni-icons
            :class="['weather-card__spin-icon', loading ? 'is-spinning' : '']"
            type="refreshempty"
            size="16"
            color="#fbf8f1"
          />
        </view>
      </view>

      <view v-if="loading && !weather" class="weather-card__state">
        <text class="weather-card__state-text">正在推窗观测今日天气…</text>
      </view>

      <view v-else-if="error && !weather" class="weather-card__state">
        <text class="weather-card__state-text">{{ error }}</text>
        <view class="weather-card__state-actions">
          <view class="weather-card__pill" @click="emit('refresh')">
            <text class="weather-card__pill-text">重新获取</text>
          </view>
          <view class="weather-card__pill weather-card__pill--ghost" @click="emit('pick-city')">
            <text class="weather-card__pill-text">手动选城</text>
          </view>
        </view>
      </view>

      <view v-else class="weather-card__focus">
        <view class="weather-card__temp-row">
          <view class="weather-card__temp-group">
            <text class="weather-card__temp">{{ temperature }}</text>
            <text class="weather-card__unit">°C</text>
          </view>
          <view class="weather-card__badge">
            <text class="weather-card__badge-text">{{ label }}</text>
          </view>
        </view>
        <text class="weather-card__note">{{ skyNote }}</text>
      </view>
    </view>

    <!-- 明信片纸本底栏：气象指标与三日天色 -->
    <view v-if="weather" class="weather-card__mat">
      <view class="weather-card__metrics">
        <view v-for="item in metaList" :key="item.key" class="weather-card__metric">
          <text class="weather-card__metric-label">{{ item.label }}</text>
          <text class="weather-card__metric-value">{{ item.value }}</text>
        </view>
      </view>

      <view v-if="dailyList.length" class="weather-card__daily">
        <view v-for="(day, index) in dailyList" :key="day.date" class="weather-card__daily-item">
          <text class="weather-card__daily-day">{{ dayLabel(day.date, index) }}</text>
          <text class="weather-card__daily-cond">{{ getWeatherLabel(day.weatherCode) }}</text>
          <text class="weather-card__daily-temp">
            {{ Math.round(day.max ?? 0) }}° / {{ Math.round(day.min ?? 0) }}°
          </text>
        </view>
      </view>

      <view v-if="weather?.degradedReason" class="weather-card__notice" @click="emit('pick-city')">
        <view class="weather-card__notice-left">
          <uni-icons type="info" size="13" color="#8c6d53" />
          <text class="weather-card__notice-text">
            {{ weather.degradedReason }}，当前展示备选城市
          </text>
        </view>
        <text class="weather-card__notice-action">切换 ›</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.weather-card {
  padding: 12rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-lg;
  box-shadow: 0 10rpx 28rpx rgba(36, 33, 29, 0.06);
}

.weather-card__window {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 336rpx;
  padding: $dm-space-lg;
  border-radius: $dm-radius-md;
  overflow: hidden;
  background-color: #3d4a59;
}

.weather-card__art {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.weather-card__scrim {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: linear-gradient(
    180deg,
    rgba(20, 18, 15, 0.46) 0%,
    rgba(20, 18, 15, 0.2) 42%,
    rgba(20, 18, 15, 0.78) 100%
  );
}

.weather-card__scrim--strong {
  background: rgba(20, 18, 15, 0.62);
}

.weather-card__head,
.weather-card__focus,
.weather-card__state {
  position: relative;
  z-index: 2;
}

.weather-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.weather-card__city {
  display: flex;
  align-items: center;
  padding: 8rpx 20rpx;
  background-color: rgba(22, 19, 16, 0.52);
  border: 1rpx solid rgba(251, 248, 241, 0.32);
  border-radius: 999rpx;
}

.weather-card__city-name {
  margin: 0 8rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #fbf8f1;
}

.weather-card__actions {
  display: flex;
  align-items: center;
  padding: 8rpx 16rpx;
  background-color: rgba(22, 19, 16, 0.44);
  border-radius: 999rpx;
}

.weather-card__time {
  margin-right: 8rpx;
  font-size: 20rpx;
  color: rgba(251, 248, 241, 0.94);
}

.weather-card__spin-icon.is-spinning {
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

.weather-card__state {
  padding-top: $dm-space-xl;
}

.weather-card__state-text {
  font-size: 27rpx;
  font-weight: 500;
  color: #fbf8f1;
  text-shadow: 0 2rpx 10rpx rgba(16, 14, 12, 0.45);
}

.weather-card__state-actions {
  display: flex;
  margin-top: $dm-space-md;
}

.weather-card__pill {
  padding: 12rpx 28rpx;
  margin-right: $dm-space-sm;
  background-color: #fbf8f1;
  border-radius: $dm-radius-sm;
}

.weather-card__pill--ghost {
  background-color: rgba(22, 19, 16, 0.62);
  border: 1rpx solid rgba(251, 248, 241, 0.52);
}

.weather-card__pill-text {
  font-size: 23rpx;
  font-weight: 600;
  color: $dm-ink;
}

.weather-card__pill--ghost .weather-card__pill-text {
  color: #fbf8f1;
}

.weather-card__focus {
  padding-top: 64rpx;
}

.weather-card__temp-row {
  display: flex;
  align-items: center;
}

.weather-card__temp-group {
  display: flex;
  align-items: flex-start;
}

.weather-card__temp {
  font-family: $dm-font-serif;
  font-size: 92rpx;
  font-weight: 700;
  line-height: 0.96;
  color: #fbf8f1;
  text-shadow: 0 4rpx 18rpx rgba(16, 14, 12, 0.48);
}

.weather-card__unit {
  margin-top: 8rpx;
  margin-left: 4rpx;
  font-family: $dm-font-sans;
  font-size: 28rpx;
  font-weight: 600;
  line-height: 1;
  color: #fbf8f1;
  text-shadow: 0 2rpx 12rpx rgba(16, 14, 12, 0.48);
}

.weather-card__badge {
  margin-left: 20rpx;
  padding: 6rpx 20rpx;
  background-color: rgba(22, 19, 16, 0.56);
  border: 1rpx solid rgba(251, 248, 241, 0.4);
  border-radius: $dm-radius-sm;
}

.weather-card__badge-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #fbf8f1;
}

.weather-card__note {
  display: block;
  margin-top: 10rpx;
  font-size: 23rpx;
  letter-spacing: 0.5rpx;
  color: rgba(251, 248, 241, 0.95);
  text-shadow: 0 2rpx 10rpx rgba(16, 14, 12, 0.45);
}

.weather-card__mat {
  padding: $dm-space-md $dm-space-sm $dm-space-xs;
}

.weather-card__metrics {
  display: flex;
  justify-content: space-between;
  padding-bottom: $dm-space-md;
  border-bottom: 1rpx dashed $dm-line;
}

.weather-card__metric {
  flex: 1;
  display: flex;
  align-items: baseline;
  justify-content: center;
  border-right: 1rpx solid $dm-line;
}

.weather-card__metric:last-child {
  border-right: none;
}

.weather-card__metric-label {
  font-size: 22rpx;
  color: $dm-muted;
  margin-right: 8rpx;
}

.weather-card__metric-value {
  font-size: 26rpx;
  font-weight: 600;
  color: $dm-ink;
}

.weather-card__daily {
  display: flex;
  justify-content: space-between;
  padding-top: $dm-space-md;
}

.weather-card__daily-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.weather-card__daily-day {
  font-size: 21rpx;
  color: $dm-muted;
}

.weather-card__daily-cond {
  margin: 6rpx 0 4rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: $dm-ink;
}

.weather-card__daily-temp {
  font-size: 22rpx;
  color: $dm-subtle;
}

.weather-card__notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: $dm-space-md;
  padding: 12rpx 18rpx;
  background-color: $dm-paper;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-sm;
}

.weather-card__notice-left {
  display: flex;
  align-items: center;
  min-width: 0;
}

.weather-card__notice-text {
  margin-left: 8rpx;
  font-size: 21rpx;
  color: #7c624a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.weather-card__notice-action {
  margin-left: 12rpx;
  font-size: 22rpx;
  font-weight: 600;
  color: $dm-primary;
  flex-shrink: 0;
}

/* 紧凑邮戳态（书写页） */
.weather-stamp {
  display: flex;
  align-items: center;
  padding: 14rpx 18rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-md;
}

.weather-stamp__thumb {
  width: 112rpx;
  height: 84rpx;
  border-radius: $dm-radius-sm;
  flex-shrink: 0;
  border: 1rpx solid $dm-line;
}

.weather-stamp__main {
  flex: 1;
  margin: 0 $dm-space-md;
  overflow: hidden;
}

.weather-stamp__top {
  display: flex;
  align-items: center;
}

.weather-stamp__city {
  margin-left: 6rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: $dm-ink;
}

.weather-stamp__switch {
  margin-left: 12rpx;
  font-size: 21rpx;
  color: $dm-primary;
}

.weather-stamp__desc {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: $dm-muted;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.weather-stamp__desc--err {
  color: $dm-danger;
}

.weather-stamp__refresh {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  background-color: $dm-paper;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-sm;
}
</style>
