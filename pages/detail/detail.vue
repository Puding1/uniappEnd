<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import EmptyState from '@/components/empty-state/empty-state.vue'
import { getDiaryById, removeDiary, updateDiary } from '@/services/diary.js'
import { formatDateTime } from '@/utils/format.js'

const diaryId = ref('')
const diary = ref(null)
const loading = ref(true)
const loadError = ref('')

const weatherText = computed(() => {
  const weather = diary.value?.weather
  if (!weather || !weather.city) return ''
  const temp = Number.isFinite(weather.temperature) ? ` ${weather.temperature}°C` : ''
  return `${weather.city}${temp}${weather.label ? ` · ${weather.label}` : ''}`
})

const createdText = computed(() => formatDateTime(diary.value?.createdAt))
const updatedText = computed(() => {
  const updated = diary.value?.updatedAt
  if (!updated || updated === diary.value?.createdAt) return ''
  return formatDateTime(updated)
})

async function load() {
  if (!diaryId.value) {
    loading.value = false
    loadError.value = '缺少日记 ID，请从列表页重新进入'
    return
  }

  loading.value = true
  loadError.value = ''
  try {
    const result = await getDiaryById(diaryId.value)
    if (!result) {
      loadError.value = '日记不存在或已被删除'
      diary.value = null
    } else {
      diary.value = result
    }
  } catch (error) {
    console.error('[detail] 加载失败', error)
    loadError.value = error.message
  } finally {
    loading.value = false
  }
}

function toggleFavorite() {
  const target = diary.value
  if (!target) return

  updateDiary(target.id, {
    title: target.title,
    content: target.content,
    mood: target.mood,
    isFavorite: !target.isFavorite,
  })
    .then(() => {
      target.isFavorite = !target.isFavorite
      uni.showToast({ title: target.isFavorite ? '已收藏' : '已取消收藏', icon: 'none' })
    })
    .catch((error) => uni.showToast({ title: error.message, icon: 'none' }))
}

function editDiary() {
  if (!diary.value) return

  // 详情页通过传参把 id 交给编辑页，避免编辑页再查询一次
  uni.navigateTo({ url: `/pages/edit/edit?id=${diary.value.id}` })
}

async function deleteDiary() {
  const target = diary.value
  if (!target) return

  const confirm = await new Promise((resolve) => {
    uni.showModal({
      title: '删除日记',
      content: '删除后无法恢复，确定继续吗？',
      confirmColor: '#d7564f',
      success: (res) => resolve(res.confirm),
      fail: () => resolve(false),
    })
  })
  if (!confirm) return

  uni.showLoading({ title: '删除中', mask: true })
  try {
    await removeDiary(target.id)
  } catch (error) {
    uni.hideLoading()
    uni.showToast({ title: error.message, icon: 'none' })
    return
  }

  uni.hideLoading()
  uni.showToast({ title: '已删除', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 600)
}

function goBack() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.switchTab({ url: '/pages/list/list' })
  }
}

onLoad((options) => {
  diaryId.value = options?.id || ''
})

onShow(() => {
  load()
})
</script>

<template>
  <view class="detail-page">
    <view v-if="loading && !diary" class="detail-page__tip">
      <text class="detail-page__tip-text">加载中…</text>
    </view>

    <EmptyState
      v-else-if="loadError"
      icon="⚠️"
      title="加载失败"
      :description="loadError"
      action-text="返回列表"
      @action="goBack"
    />

    <template v-else-if="diary">
      <view class="detail-page__card">
        <view class="detail-page__head">
          <view class="detail-page__mood" :style="{ backgroundColor: `${diary.moodColor}1a` }">
            <text class="detail-page__mood-emoji">{{ diary.moodEmoji }}</text>
            <text class="detail-page__mood-label" :style="{ color: diary.moodColor }">
              {{ diary.moodLabel }}
            </text>
          </view>
          <uni-icons
            :type="diary.isFavorite ? 'star-filled' : 'star'"
            size="22"
            :color="diary.isFavorite ? '#e8a13a' : '#c9ced9'"
            @click="toggleFavorite"
          />
        </view>

        <text class="detail-page__title">{{ diary.title }}</text>

        <view class="detail-page__meta">
          <text class="detail-page__meta-text">创建于 {{ createdText }}</text>
          <text v-if="updatedText" class="detail-page__meta-text">更新于 {{ updatedText }}</text>
          <view v-if="weatherText" class="detail-page__weather">
            <uni-icons type="cloud" size="12" color="#949cad" />
            <text class="detail-page__weather-text">{{ weatherText }}</text>
          </view>
        </view>

        <view class="detail-page__divider" />

        <text class="detail-page__content">{{ diary.content }}</text>
      </view>

      <view class="detail-page__actions">
        <view class="detail-page__btn detail-page__btn--ghost" @click="deleteDiary">
          <text class="detail-page__btn-text detail-page__btn-text--danger">删除</text>
        </view>
        <view class="detail-page__btn detail-page__btn--primary" @click="editDiary">
          <text class="detail-page__btn-text">编辑日记</text>
        </view>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.detail-page {
  min-height: 100vh;
  padding: $dm-space-lg;
  background-color: $dm-bg;
}

.detail-page__tip {
  padding: 120rpx 0;
  text-align: center;
}

.detail-page__tip-text {
  font-size: 26rpx;
  color: $dm-muted;
}

.detail-page__card {
  padding: $dm-space-xl;
  background-color: $dm-card;
  border-radius: $dm-radius-lg;
  box-shadow: 0 8rpx 30rpx rgba(47, 53, 66, 0.06);
}

.detail-page__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-page__mood {
  display: flex;
  align-items: center;
  padding: 6rpx 20rpx;
  border-radius: 999rpx;
}

.detail-page__mood-emoji {
  font-size: 24rpx;
  margin-right: 8rpx;
}

.detail-page__mood-label {
  font-size: 24rpx;
  font-weight: 500;
}

.detail-page__title {
  display: block;
  margin-top: $dm-space-lg;
  font-size: 42rpx;
  font-weight: 600;
  line-height: 1.4;
  color: $dm-ink;
}

.detail-page__meta {
  margin-top: $dm-space-md;
}

.detail-page__meta-text {
  display: block;
  font-size: 22rpx;
  color: $dm-muted;
  line-height: 1.8;
}

.detail-page__weather {
  display: flex;
  align-items: center;
  margin-top: $dm-space-xs;
}

.detail-page__weather-text {
  margin-left: 6rpx;
  font-size: 22rpx;
  color: $dm-muted;
}

.detail-page__divider {
  height: 1rpx;
  margin: $dm-space-lg 0;
  background-color: $dm-line;
}

.detail-page__content {
  display: block;
  font-size: 30rpx;
  line-height: 1.9;
  color: $dm-subtle;
  white-space: pre-wrap;
  word-break: break-word;
}

.detail-page__actions {
  display: flex;
  margin-top: $dm-space-xl;
}

.detail-page__btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 92rpx;
  border-radius: $dm-radius-md;
}

.detail-page__btn--ghost {
  margin-right: $dm-space-md;
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
}

.detail-page__btn--primary {
  background: linear-gradient(135deg, #e8734a 0%, #f0a24d 100%);
}

.detail-page__btn-text {
  font-size: 28rpx;
  color: #ffffff;
}

.detail-page__btn-text--danger {
  color: $dm-danger;
}
</style>
