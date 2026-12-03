<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'journal' },
  icon: { type: String, default: '' },
  title: { type: String, default: '暂无手记' },
  description: { type: String, default: '' },
  actionText: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['action'])

const illustrationSrc = computed(() => {
  if (props.variant === 'search' || props.icon === 'search') {
    return '/static/illustrations/empty-search.jpg'
  }
  return '/static/illustrations/empty-journal.jpg'
})

const isAlert = computed(() => props.variant === 'error')
</script>

<template>
  <view :class="['empty-state', compact ? 'empty-state--compact' : '']">
    <view class="empty-state__frame">
      <image class="empty-state__art" :src="illustrationSrc" mode="aspectFit" />
    </view>

    <view v-if="isAlert" class="empty-state__tag">
      <text class="empty-state__tag-text">读取异常</text>
    </view>

    <text class="empty-state__title">{{ title }}</text>
    <text v-if="description" class="empty-state__desc">{{ description }}</text>

    <view v-if="actionText" class="empty-state__action" @click="emit('action')">
      <text class="empty-state__action-text">{{ actionText }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 72rpx $dm-space-lg;
  background-color: $dm-paper;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-lg;
}

.empty-state--compact {
  padding: 48rpx $dm-space-lg;
}

.empty-state__frame {
  width: 220rpx;
  height: 220rpx;
  margin-bottom: $dm-space-md;
  border-radius: $dm-radius-md;
  overflow: hidden;
  background-color: #fbf8f1;
}

.empty-state--compact .empty-state__frame {
  width: 180rpx;
  height: 180rpx;
}

.empty-state__art {
  width: 100%;
  height: 100%;
}

.empty-state__tag {
  padding: 4rpx 16rpx;
  margin-bottom: 10rpx;
  background-color: #f9e8e6;
  border: 1rpx solid #e6bfb9;
  border-radius: $dm-radius-sm;
}

.empty-state__tag-text {
  font-size: 20rpx;
  color: $dm-danger;
}

.empty-state__title {
  font-family: $dm-font-serif;
  font-size: 32rpx;
  font-weight: 600;
  color: $dm-ink;
}

.empty-state__desc {
  max-width: 520rpx;
  margin-top: 8rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: $dm-muted;
  text-align: center;
}

.empty-state__action {
  margin-top: $dm-space-lg;
  padding: 16rpx 44rpx;
  background-color: $dm-ink-btn;
  border-radius: $dm-radius-sm;
}

.empty-state__action-text {
  font-size: 26rpx;
  font-weight: 500;
  color: #fbf8f1;
}
</style>
