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
  const temp = Number.isFinite(weather.temperature) ? ` ${Math.round(weather.temperature)}°C` : ''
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
    loadError.value = '缺少手记 ID，请从列表页重新进入'
    return
  }

  loading.value = true
  loadError.value = ''
  try {
    const result = await getDiaryById(diaryId.value)
    if (!result) {
      loadError.value = '这篇手记不存在或已被删除'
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
      uni.showToast({ title: target.isFavorite ? '已收入珍藏' : '已取消珍藏', icon: 'none' })
    })
    .catch((error) => uni.showToast({ title: error.message, icon: 'none' }))
}

function editDiary() {
  if (!diary.value) return
  uni.navigateTo({ url: `/pages/edit/edit?id=${diary.value.id}` })
}

async function deleteDiary() {
  const target = diary.value
  if (!target) return

  const confirm = await new Promise((resolve) => {
    uni.showModal({
      title: '删除手记',
      content: '删除后无法恢复，确定移除这篇记录吗？',
      confirmColor: '#b5443c',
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
      <text class="detail-page__tip-text">正在展卷…</text>
    </view>

    <EmptyState
      v-else-if="loadError"
      variant="error"
      title="无法展读手记"
      :description="loadError"
      action-text="返回手记目录"
      @action="goBack"
    />

    <template v-else-if="diary">
      <view class="detail-page__sheet">
        <!-- 顶部当时天空画幅（若有天气快照则展示对应手绘窗景） -->
        <view v-if="diary.weather?.artwork" class="detail-page__banner">
          <image class="detail-page__banner-art" :src="diary.weather.artwork" mode="aspectFill" />
          <view class="detail-page__banner-scrim" />
          <view v-if="weatherText" class="detail-page__sky-stamp">
            <uni-icons type="location-filled" size="12" color="#fbf8f1" />
            <text class="detail-page__sky-text">那日天空 · {{ weatherText }}</text>
          </view>
        </view>

        <view class="detail-page__paper-body">
          <!-- 日期与心情印章栏 -->
          <view class="detail-page__top">
            <view class="detail-page__date-stamp">
              <text class="detail-page__day">{{ diary.almanac?.day || '--' }}</text>
              <view class="detail-page__date-sub">
                <text class="detail-page__ym">{{ diary.almanac?.yearMonth }}</text>
                <text class="detail-page__week">{{ diary.almanac?.weekday }}</text>
              </view>
            </view>

            <view class="detail-page__mood" :style="{ borderColor: `${diary.moodColor}45` }">
              <image
                v-if="diary.moodIcon"
                class="detail-page__mood-icon"
                :src="diary.moodIcon"
                mode="aspectFill"
              />
              <view class="detail-page__mood-texts">
                <text class="detail-page__mood-label" :style="{ color: diary.moodColor }">
                  {{ diary.moodLabel }}
                </text>
                <text v-if="diary.moodNote" class="detail-page__mood-note">
                  {{ diary.moodNote }}
                </text>
              </view>
            </view>
          </view>

          <text class="detail-page__title">{{ diary.title }}</text>

          <view class="detail-page__meta">
            <text class="detail-page__meta-text">落笔于 {{ createdText }}</text>
            <text v-if="updatedText" class="detail-page__meta-text">
              修订于 {{ updatedText }}
            </text>
          </view>

          <view class="detail-page__divider" />

          <text class="detail-page__content">{{ diary.content }}</text>

          <view class="detail-page__colophon">
            <text class="detail-page__colophon-text">— DiaryMemo 手记存档 —</text>
          </view>
        </view>
      </view>

      <!-- 底部信笺操作栏 -->
      <view class="detail-page__bar">
        <view class="detail-page__icon-btn" @click="toggleFavorite">
          <uni-icons
            :type="diary.isFavorite ? 'star-filled' : 'star'"
            size="18"
            :color="diary.isFavorite ? '#c28b30' : '#766d61'"
          />
          <text class="detail-page__icon-btn-text">
            {{ diary.isFavorite ? '已珍藏' : '珍藏' }}
          </text>
        </view>

        <view class="detail-page__icon-btn" @click="deleteDiary">
          <uni-icons type="trash" size="18" color="#b5443c" />
          <text class="detail-page__icon-btn-text detail-page__icon-btn-text--danger">删除</text>
        </view>

        <view class="detail-page__primary-btn" @click="editDiary">
          <uni-icons type="compose" size="16" color="#fbf8f1" />
          <text class="detail-page__primary-btn-text">修订此篇</text>
        </view>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.detail-page {
  min-height: 100vh;
  padding: $dm-space-lg $dm-space-lg 180rpx;
  background-color: $dm-bg;
}

.detail-page__tip {
  padding: 140rpx 0;
  text-align: center;
}

.detail-page__tip-text {
  font-size: 26rpx;
  color: $dm-muted;
}

.detail-page__sheet {
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-lg;
  overflow: hidden;
  box-shadow: 0 10rpx 28rpx rgba(36, 33, 29, 0.05);
}

.detail-page__banner {
  position: relative;
  height: 220rpx;
  overflow: hidden;
  background-color: #465362;
}

.detail-page__banner-art {
  width: 100%;
  height: 100%;
}

.detail-page__banner-scrim {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: linear-gradient(180deg, rgba(22, 20, 18, 0.12) 0%, rgba(22, 20, 18, 0.58) 100%);
}

.detail-page__sky-stamp {
  position: absolute;
  left: $dm-space-lg;
  bottom: 20rpx;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 6rpx 18rpx;
  background-color: rgba(24, 21, 18, 0.48);
  border: 1rpx solid rgba(251, 248, 241, 0.3);
  border-radius: $dm-radius-sm;
}

.detail-page__sky-text {
  margin-left: 8rpx;
  font-size: 22rpx;
  color: #fbf8f1;
}

.detail-page__paper-body {
  padding: $dm-space-xl $dm-space-lg;
}

.detail-page__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-page__date-stamp {
  display: flex;
  align-items: center;
}

.detail-page__day {
  font-family: $dm-font-serif;
  font-size: 56rpx;
  font-weight: 700;
  line-height: 1;
  color: $dm-ink;
}

.detail-page__date-sub {
  display: flex;
  flex-direction: column;
  margin-left: 14rpx;
  padding-left: 14rpx;
  border-left: 1rpx solid $dm-line-strong;
}

.detail-page__ym {
  font-size: 22rpx;
  font-weight: 600;
  color: $dm-subtle;
}

.detail-page__week {
  font-size: 20rpx;
  color: $dm-muted;
}

.detail-page__mood {
  display: flex;
  align-items: center;
  padding: 8rpx 18rpx 8rpx 10rpx;
  background-color: $dm-paper;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-sm;
}

.detail-page__mood-icon {
  width: 52rpx;
  height: 52rpx;
  margin-right: 12rpx;
  border-radius: 8rpx;
}

.detail-page__mood-texts {
  display: flex;
  flex-direction: column;
}

.detail-page__mood-label {
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1.2;
}

.detail-page__mood-note {
  margin-top: 2rpx;
  font-size: 19rpx;
  color: $dm-muted;
}

.detail-page__title {
  display: block;
  margin-top: $dm-space-xl;
  font-family: $dm-font-serif;
  font-size: 42rpx;
  font-weight: 700;
  line-height: 1.42;
  color: $dm-ink;
}

.detail-page__meta {
  margin-top: $dm-space-sm;
}

.detail-page__meta-text {
  display: block;
  font-size: 22rpx;
  color: $dm-muted;
  line-height: 1.7;
}

.detail-page__divider {
  height: 1rpx;
  margin: $dm-space-lg 0;
  border-bottom: 1rpx dashed $dm-line-strong;
}

.detail-page__content {
  display: block;
  min-height: 320rpx;
  font-size: 30rpx;
  line-height: 2;
  color: $dm-ink;
  white-space: pre-wrap;
  word-break: break-word;
}

.detail-page__colophon {
  margin-top: $dm-space-xl;
  padding-top: $dm-space-md;
  border-top: 1rpx solid $dm-line;
  text-align: center;
}

.detail-page__colophon-text {
  font-family: $dm-font-serif;
  font-size: 21rpx;
  letter-spacing: 2rpx;
  color: $dm-faint;
}

.detail-page__bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  padding: 18rpx $dm-space-lg calc(18rpx + env(safe-area-inset-bottom));
  background-color: $dm-paper;
  border-top: 1rpx solid $dm-line-strong;
}

.detail-page__icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 82rpx;
  padding: 0 26rpx;
  margin-right: 16rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-sm;
}

.detail-page__icon-btn-text {
  margin-left: 8rpx;
  font-size: 25rpx;
  color: $dm-subtle;
}

.detail-page__icon-btn-text--danger {
  color: $dm-danger;
}

.detail-page__primary-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 82rpx;
  background-color: $dm-ink-btn;
  border-radius: $dm-radius-sm;
}

.detail-page__primary-btn-text {
  margin-left: 10rpx;
  font-size: 27rpx;
  font-weight: 500;
  letter-spacing: 1rpx;
  color: #fbf8f1;
}
</style>
