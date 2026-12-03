<script setup>
import { computed } from 'vue'

const props = defineProps({
  diary: { type: Object, required: true },
  showChevron: { type: Boolean, default: true },
})
const emit = defineEmits(['click', 'toggle-favorite'])

const SKY_DOT_COLORS = {
  clear: '#d4882a',
  cloudy: '#788796',
  fog: '#8d949c',
  rain: '#49748f',
  snow: '#6c92b0',
  storm: '#4d526e',
  unknown: '#9c9284',
}

const skyDotColor = computed(
  () => SKY_DOT_COLORS[props.diary.weather?.group] || SKY_DOT_COLORS.unknown
)

const weatherText = computed(() => {
  const weather = props.diary.weather
  if (!weather || !weather.city) return ''
  const temp = Number.isFinite(weather.temperature) ? ` ${Math.round(weather.temperature)}°C` : ''
  return `${weather.city}${temp}${weather.label ? ` · ${weather.label}` : ''}`
})

function onClick() {
  emit('click', props.diary)
}

function onToggleFavorite() {
  emit('toggle-favorite', props.diary)
}
</script>

<template>
  <view class="diary-item" @click="onClick">
    <!-- 左侧台历撕页栏 -->
    <view class="diary-item__almanac">
      <text class="diary-item__day">{{ diary.almanac?.day || '--' }}</text>
      <text class="diary-item__month">{{ diary.almanac?.monthNum || '' }}</text>
      <text class="diary-item__week">{{ diary.almanac?.weekday || '' }}</text>
    </view>

    <!-- 右侧手记正文栏 -->
    <view class="diary-item__body">
      <view class="diary-item__head">
        <view class="diary-item__mood" :style="{ borderColor: `${diary.moodColor}45` }">
          <image
            v-if="diary.moodIcon"
            class="diary-item__mood-icon"
            :src="diary.moodIcon"
            mode="aspectFill"
          />
          <text class="diary-item__mood-label" :style="{ color: diary.moodColor }">
            {{ diary.moodLabel }}
          </text>
        </view>

        <view class="diary-item__head-right">
          <text class="diary-item__time">{{ diary.timeText }}</text>
          <view class="diary-item__fav" @click.stop="onToggleFavorite">
            <uni-icons
              :type="diary.isFavorite ? 'star-filled' : 'star'"
              size="17"
              :color="diary.isFavorite ? '#c28b30' : '#b8ae9c'"
            />
          </view>
        </view>
      </view>

      <text class="diary-item__title">{{ diary.title }}</text>
      <text class="diary-item__summary">{{ diary.summary }}</text>

      <view class="diary-item__foot">
        <view v-if="weatherText" class="diary-item__weather">
          <view class="diary-item__sky-dot" :style="{ backgroundColor: skyDotColor }" />
          <text class="diary-item__weather-text">{{ weatherText }}</text>
        </view>
        <view v-else class="diary-item__weather">
          <text class="diary-item__weather-text">未附天气记录</text>
        </view>

        <text v-if="showChevron" class="diary-item__read">展读 ›</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.diary-item {
  display: flex;
  align-items: stretch;
  padding: $dm-space-lg;
  margin-bottom: $dm-space-md;
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-md;
  box-shadow: 0 6rpx 18rpx rgba(36, 33, 29, 0.035);
}

.diary-item__almanac {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  width: 96rpx;
  padding-right: $dm-space-md;
  margin-right: $dm-space-md;
  border-right: 1rpx solid $dm-line;
  flex-shrink: 0;
}

.diary-item__day {
  font-family: $dm-font-serif;
  font-size: 48rpx;
  font-weight: 700;
  line-height: 1.05;
  color: $dm-ink;
}

.diary-item__month {
  margin-top: 6rpx;
  font-size: 21rpx;
  font-weight: 500;
  color: $dm-subtle;
}

.diary-item__week {
  margin-top: 4rpx;
  font-size: 20rpx;
  color: $dm-muted;
}

.diary-item__body {
  flex: 1;
  min-width: 0;
}

.diary-item__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.diary-item__mood {
  display: flex;
  align-items: center;
  padding: 4rpx 14rpx 4rpx 8rpx;
  background-color: $dm-paper;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-sm;
}

.diary-item__mood-icon {
  width: 34rpx;
  height: 34rpx;
  margin-right: 8rpx;
  border-radius: 6rpx;
}

.diary-item__mood-label {
  font-size: 22rpx;
  font-weight: 600;
}

.diary-item__head-right {
  display: flex;
  align-items: center;
}

.diary-item__time {
  font-size: 21rpx;
  color: $dm-muted;
  margin-right: 10rpx;
}

.diary-item__fav {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44rpx;
  height: 44rpx;
}

.diary-item__title {
  display: block;
  margin-top: 14rpx;
  font-family: $dm-font-serif;
  font-size: 33rpx;
  font-weight: 600;
  line-height: 1.38;
  color: $dm-ink;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.diary-item__summary {
  display: -webkit-box;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: $dm-subtle;
  line-height: 1.65;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.diary-item__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18rpx;
  padding-top: 14rpx;
  border-top: 1rpx dashed $dm-line;
}

.diary-item__weather {
  display: flex;
  align-items: center;
  min-width: 0;
}

.diary-item__sky-dot {
  width: 14rpx;
  height: 14rpx;
  margin-right: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.diary-item__weather-text {
  font-size: 22rpx;
  color: $dm-muted;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.diary-item__read {
  font-size: 22rpx;
  font-weight: 500;
  color: $dm-primary;
  flex-shrink: 0;
  margin-left: $dm-space-sm;
}
</style>
