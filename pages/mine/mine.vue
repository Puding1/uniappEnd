<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { APP_INFO } from '@/constants/app.js'
import { DATA_SOURCE } from '@/constants/config.js'
import { getDiaryStats } from '@/services/diary.js'

const PRESET_FAV_KEY = 'dm:list-preset-fav'

const stats = ref({ total: 0, favorites: 0, weekly: 0 })
const loading = ref(false)
const loadError = ref('')

const storageLabel = computed(() => (DATA_SOURCE === 'cloud' ? 'uniCloud 云数据库' : '设备本地存储'))

const statCards = computed(() => [
  { key: 'total', label: '总篇目', unit: '篇', value: stats.value.total, action: goList },
  {
    key: 'favorites',
    label: '珍藏夹',
    unit: '篇',
    value: stats.value.favorites,
    action: goFavorites,
  },
  { key: 'weekly', label: '近七日', unit: '篇', value: stats.value.weekly, action: goList },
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

function goFavorites() {
  try {
    uni.setStorageSync(PRESET_FAV_KEY, '1')
  } catch {}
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
        : '当前使用本地存储，无需任何配置即可体验全部增删改查功能。\n\n如需切换到云数据库：把 constants/config.js 中的 DATA_SOURCE 改为 "cloud"，再在 HBuilderX 中关联 uniCloud 服务空间并上传 database 下的 schema。',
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
    <!-- 书房案头手绘藏书票卡片 -->
    <view class="mine-page__bookplate">
      <view class="mine-page__art-wrap">
        <image
          class="mine-page__art"
          src="/static/illustrations/hero-desk.jpg"
          mode="aspectFill"
        />
      </view>
      <view class="mine-page__caption">
        <view class="mine-page__brand">
          <text class="mine-page__name">{{ APP_INFO.name }}</text>
          <view class="mine-page__seal">
            <text class="mine-page__seal-text">手记本</text>
          </view>
        </view>
        <text class="mine-page__slogan">把每一天的心情，和那天的天空一起收好</text>
      </view>
    </view>

    <!-- 纸本账册统计栏 -->
    <view class="mine-page__ledger">
      <view
        v-for="item in statCards"
        :key="item.key"
        class="mine-page__stat"
        @click="item.action()"
      >
        <text class="mine-page__stat-label">{{ item.label }}</text>
        <view class="mine-page__stat-num-row">
          <text class="mine-page__stat-value">{{ loading ? '—' : item.value }}</text>
          <text class="mine-page__stat-unit">{{ item.unit }}</text>
        </view>
      </view>
    </view>

    <view v-if="loadError" class="mine-page__error" @click="loadStats">
      <uni-icons type="info" size="14" color="#b5443c" />
      <text class="mine-page__error-text">{{ loadError }}，轻触重试</text>
    </view>

    <!-- 常用操作：直达珍藏筛选、提笔、数据存储说明 -->
    <view class="mine-page__group">
      <view class="mine-page__row" @click="goFavorites">
        <uni-icons type="star" size="17" color="#544e45" />
        <text class="mine-page__row-text">检阅珍藏手记</text>
        <uni-icons type="right" size="14" color="#9c9284" />
      </view>
      <view class="mine-page__row" @click="createDiary">
        <uni-icons type="compose" size="17" color="#544e45" />
        <text class="mine-page__row-text">提笔</text>
        <uni-icons type="right" size="14" color="#9c9284" />
      </view>
      <view class="mine-page__row" @click="openStorageInfo">
        <uni-icons type="folder-add" size="17" color="#544e45" />
        <text class="mine-page__row-text">数据存储说明</text>
        <uni-icons type="right" size="14" color="#9c9284" />
      </view>
    </view>

    <!-- 版权与技术参数页记 -->
    <view class="mine-page__group">
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">版本编号</text>
        <text class="mine-page__row-value">v{{ APP_INFO.version }}</text>
      </view>
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">存储介质</text>
        <text class="mine-page__row-value">{{ storageLabel }}</text>
      </view>
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">气象观测源</text>
        <text class="mine-page__row-value">Open-Meteo</text>
      </view>
      <view class="mine-page__row mine-page__row--static">
        <text class="mine-page__row-text">应用架构</text>
        <text class="mine-page__row-value">uni-app · Vue 3 · uniCloud</text>
      </view>
    </view>

    <text class="mine-page__footer">{{ APP_INFO.copyright }}</text>
  </view>
</template>

<style scoped lang="scss">
.mine-page {
  min-height: 100vh;
  padding: $dm-space-lg $dm-space-lg calc(var(--window-bottom, 0px) + 96rpx);
  background-color: $dm-bg;
}

.mine-page__bookplate {
  padding: 12rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-lg;
  box-shadow: 0 10rpx 28rpx rgba(36, 33, 29, 0.05);
}

.mine-page__art-wrap {
  height: 290rpx;
  border-radius: $dm-radius-md;
  overflow: hidden;
  border: 1rpx solid $dm-line;
}

.mine-page__art {
  width: 100%;
  height: 100%;
}

.mine-page__caption {
  padding: $dm-space-md $dm-space-sm $dm-space-xs;
}

.mine-page__brand {
  display: flex;
  align-items: center;
}

.mine-page__name {
  font-family: $dm-font-serif;
  font-size: 38rpx;
  font-weight: 700;
  color: $dm-ink;
}

.mine-page__seal {
  margin-left: 14rpx;
  padding: 2rpx 14rpx;
  background-color: $dm-primary-soft;
  border: 1rpx solid $dm-primary;
  border-radius: 6rpx;
}

.mine-page__seal-text {
  font-size: 20rpx;
  font-weight: 600;
  color: $dm-primary-dark;
}

.mine-page__slogan {
  display: block;
  margin-top: 6rpx;
  font-size: 24rpx;
  color: $dm-subtle;
}

.mine-page__ledger {
  display: flex;
  margin-top: $dm-space-lg;
  padding: $dm-space-lg 0;
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-md;
}

.mine-page__stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-right: 1rpx solid $dm-line;
}

.mine-page__stat:last-child {
  border-right: none;
}

.mine-page__stat-label {
  font-size: 22rpx;
  color: $dm-muted;
}

.mine-page__stat-num-row {
  display: flex;
  align-items: baseline;
  margin-top: 8rpx;
}

.mine-page__stat-value {
  font-family: $dm-font-serif;
  font-size: 46rpx;
  font-weight: 700;
  line-height: 1;
  color: $dm-ink;
}

.mine-page__stat-unit {
  margin-left: 6rpx;
  font-size: 21rpx;
  color: $dm-muted;
}

.mine-page__error {
  display: flex;
  align-items: center;
  margin-top: $dm-space-md;
  padding: $dm-space-md $dm-space-lg;
  background-color: #f9e8e6;
  border: 1rpx solid #e6bfb9;
  border-radius: $dm-radius-sm;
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
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-md;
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
  margin-left: 14rpx;
  font-size: 28rpx;
  color: $dm-ink;
}

.mine-page__row--static .mine-page__row-text {
  margin-left: 0;
  color: $dm-subtle;
}

.mine-page__row-arrow {
  font-size: 23rpx;
  color: $dm-primary;
}

.mine-page__row-value {
  font-size: 24rpx;
  color: $dm-muted;
}

.mine-page__footer {
  display: block;
  margin-top: $dm-space-xl;
  font-family: $dm-font-serif;
  font-size: 21rpx;
  letter-spacing: 1rpx;
  color: $dm-faint;
  text-align: center;
}
</style>
