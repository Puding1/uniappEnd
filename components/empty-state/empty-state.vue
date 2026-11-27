<script setup>
defineProps({
  icon: { type: String, default: '📔' },
  title: { type: String, default: '暂无数据' },
  description: { type: String, default: '' },
  actionText: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['action'])
</script>

<template>
  <view :class="['empty-state', compact ? 'empty-state--compact' : '']">
    <text class="empty-state__icon">{{ icon }}</text>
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
  padding: 100rpx $dm-space-lg;
}

.empty-state--compact {
  padding: $dm-space-xl $dm-space-lg;
}

.empty-state__icon {
  font-size: 72rpx;
  margin-bottom: $dm-space-md;
}

.empty-state__title {
  font-size: 28rpx;
  color: $dm-subtle;
}

.empty-state__desc {
  margin-top: $dm-space-xs;
  font-size: 24rpx;
  color: $dm-muted;
  text-align: center;
}

.empty-state__action {
  margin-top: $dm-space-lg;
  padding: 12rpx 40rpx;
  background-color: $dm-primary;
  border-radius: 999rpx;
}

.empty-state__action-text {
  font-size: 26rpx;
  color: #ffffff;
}
</style>
