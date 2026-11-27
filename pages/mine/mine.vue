<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { APP_INFO } from '@/constants/app.js'
import { DATA_SOURCE } from '@/constants/config.js'
import { getDiaryStats } from '@/services/diary.js'

const stats = ref({ total: 0, favorites: 0, weekly: 0 })
const loading = ref(false)
const loadError = ref('')

const storageLabel = computed(() => (DATA_SOURCE === 'cloud' ? 'uniCloud 云数据库' : '本地存储'))

const statCards = computed(() => [
  { key: 'total', label: '日记总数', value: stats.value.total, emoji: '📔' },
  { key: 'favorites', label: '收藏', value: stats.value.favorites, emoji: '⭐' },
  { key: 'weekly', label: '近 7 天', value: stats.value.weekly, emoji: '🗓️' },
])

async function loadStats() {
  loading.value = true
  loadError.value = ''
  try {
    stats.value = await getDiaryStats()
  } catch (error) {
    console.error('[mine] 加载统计失败', error)
    loadError.value = error.message
  } finally {
    loading.value = false
  }
}

function goList() {
  uni.switchTab({ url: '/pages/list/list' })
}

function createDiary() {
  uni.navigateTo({ url: '/pages/edit/edit' })
}

function openStorageInfo() {
  uni.showModal({
    title: '数据存储说明',
    content:
      DATA_SOURCE === 'cloud'
        ? '当前使用 uniCloud 云数据库。\n\n1. 在 HBuilderX 中右键 uniCloud-aliyun 目录关联（或创建）云服务空间；\n2. 右键 database/diary.schema.json 上传 schema；\n3. 可选：右键 db_init.json 初始化示例数据。'
        : '当前使用本地存储，无需任何配置即可使用全部功能。\n\n如需切换到云数据库：把 constants/config.js 中的 DATA_SOURCE 改为 "cloud"，再在 HBuilderX 中关联 uniCloud 服务空间并上传 database 下的 schema。',
    showCancel: false,
    confirmText: '知道了',
  })
}

onShow(() => {
  loadStats()
})
</script>

<template>
  <view class="mine-page">
    <view class="mine-page__profile">
      <text class="mine-page__avatar">🖋️</text>
      <view class="mine-page__profile-main">
        <text class="mine-page__name">DiaryMemo</text>
        <text class="mine-page__slogan">记录每天的心情与天气</text>
      </view>
    </view>

    <view class="mine-page__stats">
      <view v-for="item in statCards" :key="item.key" class="mine-page__stat">
        <text class="mine-page__stat-emoji">{{ item.emoji }}</text>
        <text class="mine-page__stat-value">{{ loading ? '—' : item.value }}</text>
        <text class="mine-page__stat-label">{{ item.label }}</text>
      </view>
    </view>

    <view v-if="loadError" class="mine-page__error" @click="loadStats">
      <uni-icons type="info" size="14" color="#d7564f" />
      <text class="mine-page__error-text">{{ loadError }}，点击重试</text>
    </view>

    <view class="mine-page__group">
      <view class="mine-page__row" @click="goList">
        <uni-icons type="list" size="18" color="#949cad" />
        <text class="mine-page__row-text">全部日记</text>
        <uni-icons type="right" size="14" color="#c9ced9" />
      </view>
      <view class="mine-page__row" @click="createDiary">
        <uni-icons type="compose" size="18" color="#949cad" />
        <text class="mine-page__row-text">写日记</text>
        <uni-icons type="right" size="14" color="#c9ced9" />
      </view>
      <view class="mine-page__row" @click="openStorageInfo">
        <uni-icons type="cloud-download" size="18" color="#949cad" />
        <text class="mine-page__row-text">数据存储说明</text>
        <uni-icons type="right" size="14" color="#c9ced9" />
      </view>
    </view>

    <view class="mine-page__group">
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">版本</text>
        <text class="mine-page__row-value">{{ APP_INFO.version }}</text>
      </view>
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">数据存储</text>
        <text class="mine-page__row-value">{{ storageLabel }}</text>
      </view>
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">天气数据</text>
        <text class="mine-page__row-value">Open-Meteo</text>
      </view>
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">技术栈</text>
        <text class="mine-page__row-value">uni-app · Vue3 · uniCloud</text>
      </view>
    </view>

    <text class="mine-page__footer">{{ APP_INFO.copyright }}</text>
  </view>
</template>

<style scoped lang="scss">
.mine-page {
  min-height: 100vh;
  padding: $dm-space-lg;
  background-color: $dm-bg;
}

.mine-page__profile {
  display: flex;
  align-items: center;
  padding: $dm-space-xl $dm-space-lg;
  background: linear-gradient(135deg, #e8734a 0%, #f0a24d 100%);
  border-radius: $dm-radius-lg;
  box-shadow: 0 16rpx 40rpx rgba(232, 115, 74, 0.25);
}

.mine-page__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 104rpx;
  height: 104rpx;
  font-size: 44rpx;
  background-color: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
}

.mine-page__profile-main {
  display: flex;
  flex-direction: column;
  margin-left: $dm-space-lg;
}

.mine-page__name {
  font-size: 34rpx;
  font-weight: 600;
  color: #ffffff;
}

.mine-page__slogan {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.85);
}

.mine-page__stats {
  display: flex;
  margin-top: $dm-space-lg;
  padding: $dm-space-lg 0;
  background-color: $dm-card;
  border-radius: $dm-radius-lg;
  box-shadow: 0 8rpx 24rpx rgba(47, 53, 66, 0.05);
}

.mine-page__stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.mine-page__stat-emoji {
  font-size: 28rpx;
}

.mine-page__stat-value {
  margin-top: 6rpx;
  font-size: 40rpx;
  font-weight: 600;
  color: $dm-ink;
}

.mine-page__stat-label {
  margin-top: 2rpx;
  font-size: 22rpx;
  color: $dm-muted;
}

.mine-page__error {
  display: flex;
  align-items: center;
  margin-top: $dm-space-md;
  padding: $dm-space-md $dm-space-lg;
  background-color: #fdeceb;
  border-radius: $dm-radius-md;
}

.mine-page__error-text {
  margin-left: 8rpx;
  font-size: 22rpx;
  color: $dm-danger;
}

.mine-page__group {
  margin-top: $dm-space-lg;
  padding: 0 $dm-space-lg;
  background-color: $dm-card;
  border-radius: $dm-radius-lg;
  box-shadow: 0 8rpx 24rpx rgba(47, 53, 66, 0.05);
}

.mine-page__row {
  display: flex;
  align-items: center;
  min-height: 96rpx;
  border-bottom: 1rpx solid $dm-line;
}

.mine-page__row:last-child {
  border-bottom: none;
}

.mine-page__row-text {
  flex: 1;
  margin-left: $dm-space-sm;
  font-size: 28rpx;
  color: $dm-ink;
}

.mine-page__row--static .mine-page__row-text {
  margin-left: 0;
}

.mine-page__row-value {
  font-size: 24rpx;
  color: $dm-muted;
}

.mine-page__footer {
  display: block;
  margin-top: $dm-space-xl;
  font-size: 20rpx;
  color: $dm-muted;
  text-align: center;
}
</style>
