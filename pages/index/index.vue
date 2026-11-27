<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import CityPicker from '@/components/city-picker/city-picker.vue'
import DiaryItem from '@/components/diary-item/diary-item.vue'
import EmptyState from '@/components/empty-state/empty-state.vue'
import WeatherCard from '@/components/weather-card/weather-card.vue'
import { useWeather } from '@/composables/useWeather.js'
import { listRecentDiaries } from '@/services/diary.js'
import { formatDate } from '@/utils/format.js'

const {
  weather,
  loading: weatherLoading,
  error: weatherError,
  cityPickerVisible,
  refresh: refreshWeather,
  pickCity,
  openCityPicker,
} = useWeather()

const recent = ref([])
const recentLoading = ref(false)
const recentError = ref('')

const todayText = computed(() => {
  const now = new Date()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${formatDate(now)} ${weekdays[now.getDay()]}`
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const hasRecent = computed(() => recent.value.length > 0)

async function loadRecent() {
  recentLoading.value = true
  recentError.value = ''
  try {
    recent.value = await listRecentDiaries()
  } catch (error) {
    console.error('[index] 加载最近日记失败', error)
    recentError.value = error.message
    recent.value = []
  } finally {
    recentLoading.value = false
  }
}

function openDetail(diary) {
  uni.navigateTo({ url: `/pages/detail/detail?id=${diary.id}` })
}

function createDiary() {
  uni.navigateTo({ url: '/pages/edit/edit' })
}

function goList() {
  uni.switchTab({ url: '/pages/list/list' })
}

onShow(() => {
  refreshWeather()
  loadRecent()
})
</script>

<template>
  <view class="home">
    <view class="home__header">
      <view class="home__greeting">
        <text class="home__greeting-text">{{ greeting }}</text>
        <text class="home__date">{{ todayText }}</text>
      </view>
      <view class="home__write" @click="createDiary">
        <uni-icons type="compose" size="18" color="#ffffff" />
      </view>
    </view>

    <WeatherCard
      :weather="weather"
      :loading="weatherLoading"
      :error="weatherError"
      @refresh="refreshWeather({ force: true })"
      @pick-city="openCityPicker"
    />

    <view class="home__section">
      <view class="home__section-head">
        <text class="home__section-title">最近日记</text>
        <text class="home__section-more" @click="goList">全部 ›</text>
      </view>

      <EmptyState
        v-if="recentError"
        icon="⚠️"
        title="加载失败"
        :description="recentError"
        action-text="重试"
        compact
        @action="loadRecent"
      />

      <template v-else>
        <DiaryItem v-for="item in recent" :key="item.id" :diary="item" @click="openDetail" />

        <EmptyState
          v-if="!recentLoading && !hasRecent"
          icon="📝"
          title="今天还没有记录"
          description="写下第一篇日记，顺便记下今天的天气"
          action-text="写日记"
          compact
          @action="createDiary"
        />
      </template>
    </view>

    <CityPicker v-model:visible="cityPickerVisible" @select="pickCity" />
  </view>
</template>

<style scoped lang="scss">
.home {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 28rpx) $dm-space-lg 180rpx;
  background-color: $dm-bg;
}

.home__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $dm-space-lg;
}

.home__greeting {
  display: flex;
  flex-direction: column;
}

.home__greeting-text {
  font-size: 40rpx;
  font-weight: 600;
  color: $dm-ink;
}

.home__date {
  margin-top: 4rpx;
  font-size: 24rpx;
  color: $dm-muted;
}

.home__write {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  background: linear-gradient(135deg, #e8734a 0%, #f0a24d 100%);
  border-radius: 50%;
  box-shadow: 0 8rpx 24rpx rgba(232, 115, 74, 0.35);
}

.home__section {
  margin-top: $dm-space-xl;
}

.home__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.home__section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $dm-ink;
}

.home__section-more {
  font-size: 24rpx;
  color: $dm-muted;
}
</style>
