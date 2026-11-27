<script setup>
import { computed } from 'vue'

const props = defineProps({
  diary: { type: Object, required: true },
  showChevron: { type: Boolean, default: true },
})
const emit = defineEmits(['click', 'toggle-favorite'])

const weatherText = computed(() => {
  const weather = props.diary.weather
  if (!weather || !weather.city) return ''
  const temp = Number.isFinite(weather.temperature) ? ` ${weather.temperature}°C` : ''
  return `${weather.city}${temp}${weather.label ? ` ${weather.label}` : ''}`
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
    <view class="diary-item__head">
      <view class="diary-item__mood" :style="{ backgroundColor: `${diary.moodColor}1a` }">
        <text class="diary-item__mood-emoji">{{ diary.moodEmoji }}</text>
        <text class="diary-item__mood-label" :style="{ color: diary.moodColor }">
          {{ diary.moodLabel }}
        </text>
      </view>

      <view class="diary-item__head-right">
        <text class="diary-item__time">{{ diary.timeText }}</text>
        <view class="diary-item__fav" @click.stop="onToggleFavorite">
          <uni-icons
            :type="diary.isFavorite ? 'star-filled' : 'star'"
            size="16"
            :color="diary.isFavorite ? '#e8a13a' : '#c9ced9'"
          />
        </view>
      </view>
    </view>

    <text class="diary-item__title">{{ diary.title }}</text>
    <text class="diary-item__summary">{{ diary.summary }}</text>

    <view class="diary-item__foot">
      <view v-if="weatherText" class="diary-item__weather">
        <uni-icons type="cloud" size="12" color="#949cad" />
        <text class="diary-item__weather-text">{{ weatherText }}</text>
      </view>
      <view v-else class="diary-item__weather" />

      <uni-icons v-if="showChevron" type="right" size="14" color="#c9ced9" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.diary-item {
  padding: $dm-space-lg;
  margin-bottom: $dm-space-md;
  background-color: $dm-card;
  border-radius: $dm-radius-lg;
  box-shadow: 0 8rpx 24rpx rgba(47, 53, 66, 0.05);
}

.diary-item__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.diary-item__mood {
  display: flex;
  align-items: center;
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
}

.diary-item__mood-emoji {
  font-size: 22rpx;
  margin-right: 6rpx;
}

.diary-item__mood-label {
  font-size: 22rpx;
  font-weight: 500;
}

.diary-item__head-right {
  display: flex;
  align-items: center;
}

.diary-item__time {
  font-size: 22rpx;
  color: $dm-muted;
  margin-right: $dm-space-sm;
}

.diary-item__fav {
  display: flex;
  align-items: center;
  padding: 4rpx;
}

.diary-item__title {
  display: block;
  margin-top: $dm-space-md;
  font-size: 32rpx;
  font-weight: 600;
  color: $dm-ink;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.diary-item__summary {
  display: -webkit-box;
  margin-top: $dm-space-xs;
  font-size: 26rpx;
  color: $dm-subtle;
  line-height: 1.6;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.diary-item__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: $dm-space-md;
}

.diary-item__weather {
  display: flex;
  align-items: center;
}

.diary-item__weather-text {
  margin-left: 6rpx;
  font-size: 22rpx;
  color: $dm-muted;
}
</style>
