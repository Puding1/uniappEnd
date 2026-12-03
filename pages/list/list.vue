<script setup>
import { computed, ref } from 'vue'
import { onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app'
import DiaryItem from '@/components/diary-item/diary-item.vue'
import EmptyState from '@/components/empty-state/empty-state.vue'
import { DIARY_PAGE_SIZE } from '@/constants/diary.js'
import { MOODS } from '@/constants/mood.js'
import { listDiaries, updateDiary } from '@/services/diary.js'
import { describeFilters } from '@/utils/diaryQuery.js'

const PRESET_FAV_KEY = 'dm:list-preset-fav'

const keyword = ref('')
const searchInputKey = ref(0)
const mood = ref('')
const favoriteOnly = ref(false)

const list = ref([])
const page = ref(0)
const hasMore = ref(true)
const loading = ref(false)
const loadError = ref('')
const initialized = ref(false)

const filterSummary = computed(() =>
  describeFilters({ keyword: keyword.value, mood: mood.value, favoriteOnly: favoriteOnly.value })
)
const isAllActive = computed(() => !mood.value && !favoriteOnly.value)
const showEmpty = computed(() => initialized.value && !loading.value && !list.value.length)
const emptyTitle = computed(() =>
  filterSummary.value ? '未寻得匹配的手记' : '目录尚无手记'
)
const emptyDesc = computed(() =>
  filterSummary.value
    ? `当前筛选：${filterSummary.value}`
    : '记录下今天发生的事，从第一篇手记开始'
)

async function loadPage({ reset = false } = {}) {
  if (loading.value) return
  if (!reset && !hasMore.value) return

  loading.value = true
  loadError.value = ''

  const targetPage = reset ? 0 : page.value
  try {
    const result = await listDiaries({
      keyword: keyword.value,
      mood: mood.value,
      favoriteOnly: favoriteOnly.value,
      page: targetPage,
      pageSize: DIARY_PAGE_SIZE,
    })

    list.value = reset ? result.list : [...list.value, ...result.list]
    page.value = targetPage + 1
    hasMore.value = result.hasMore
  } catch (error) {
    console.error('[list] 加载失败', error)
    loadError.value = error.message
    if (reset) list.value = []
  } finally {
    loading.value = false
    initialized.value = true
  }
}

function refresh() {
  hasMore.value = true
  loadPage({ reset: true })
}

function onKeywordInput(event) {
  keyword.value = event?.detail?.value ?? ''
}

function onSearch() {
  refresh()
}

function onClearSearch() {
  keyword.value = ''
  searchInputKey.value += 1
  refresh()
}

function selectAll() {
  if (isAllActive.value) return
  mood.value = ''
  favoriteOnly.value = false
  refresh()
}

function setMood(value) {
  mood.value = mood.value === value ? '' : value
  refresh()
}

function toggleFavoriteOnly() {
  favoriteOnly.value = !favoriteOnly.value
  refresh()
}

function resetFilters() {
  keyword.value = ''
  mood.value = ''
  favoriteOnly.value = false
  searchInputKey.value += 1
  refresh()
}

function openDetail(diary) {
  uni.navigateTo({ url: `/pages/detail/detail?id=${diary.id}` })
}

function createDiary() {
  uni.navigateTo({ url: '/pages/edit/edit' })
}

async function onToggleFavorite(diary) {
  try {
    await updateDiary(diary.id, {
      title: diary.title,
      content: diary.content,
      mood: diary.mood,
      isFavorite: !diary.isFavorite,
    })
    diary.isFavorite = !diary.isFavorite
    uni.showToast({ title: diary.isFavorite ? '已收入珍藏' : '已取消珍藏', icon: 'none' })
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

onShow(() => {
  try {
    const presetFav = uni.getStorageSync(PRESET_FAV_KEY)
    if (presetFav) {
      uni.removeStorageSync(PRESET_FAV_KEY)
      keyword.value = ''
      mood.value = ''
      favoriteOnly.value = true
      searchInputKey.value += 1
    }
  } catch {}
  refresh()
})

onReachBottom(() => {
  loadPage()
})

onPullDownRefresh(async () => {
  hasMore.value = true
  await loadPage({ reset: true })
  uni.stopPullDownRefresh()
})
</script>

<template>
  <view class="list-page">
    <view class="list-page__toolbar">
      <!-- 顶部检索栏 + 统一「提笔」主动作（消除右下悬浮胶囊遮挡条目问题） -->
      <view class="list-page__top-row">
        <view class="list-page__search">
          <uni-icons type="search" size="16" color="#766d61" />
          <input
            :key="searchInputKey"
            :value="keyword"
            class="list-page__search-input"
            type="text"
            placeholder="检索标题或正文…"
            confirm-type="search"
            @input="onKeywordInput"
            @confirm="onSearch"
          />
          <view v-if="keyword" class="list-page__search-clear" @click="onClearSearch">
            <uni-icons type="clear" size="16" color="#9c9284" />
          </view>
          <view
            :class="['list-page__search-btn', keyword.trim() ? 'is-active' : '']"
            @click="onSearch"
          >
            <text class="list-page__search-btn-text">检索</text>
          </view>
        </view>

        <view class="list-page__write" @click="createDiary">
          <uni-icons type="compose" size="15" color="#fbf8f1" />
          <text class="list-page__write-text">提笔</text>
        </view>
      </view>

      <!-- 全量可见筛选区：全部 + 珍藏 + 5 枚心绪印章自动折行，无需盲滑隐藏任何筛选项 -->
      <view class="list-page__filters">
        <view
          :class="['list-page__chip', isAllActive ? 'is-active' : '']"
          @click="selectAll"
        >
          <text class="list-page__chip-text">全部</text>
        </view>

        <view
          :class="['list-page__chip', 'list-page__chip--fav', favoriteOnly ? 'is-active' : '']"
          @click="toggleFavoriteOnly"
        >
          <uni-icons
            :type="favoriteOnly ? 'star-filled' : 'star'"
            size="14"
            :color="favoriteOnly ? '#b85038' : '#8c7a5b'"
          />
          <text class="list-page__chip-text list-page__chip-text--gap">珍藏</text>
        </view>

        <view
          v-for="item in MOODS"
          :key="item.value"
          :class="['list-page__chip', mood === item.value ? 'is-active' : '']"
          @click="setMood(item.value)"
        >
          <image class="list-page__chip-icon" :src="item.icon" mode="aspectFill" />
          <text class="list-page__chip-text">{{ item.label }}</text>
        </view>
      </view>

      <!-- 空态卡片已自带当前筛选说明与清除按钮，此处仅在列表有结果时展示，避免上下重复 -->
      <view v-if="filterSummary && !showEmpty" class="list-page__summary">
        <text class="list-page__summary-text">当前筛选：{{ filterSummary }}</text>
        <text class="list-page__summary-reset" @click="resetFilters">清除筛选</text>
      </view>
    </view>

    <view v-if="loadError" class="list-page__body">
      <EmptyState
        variant="error"
        title="目录读取失败"
        :description="loadError"
        action-text="重试"
        compact
        @action="refresh"
      />
    </view>

    <view v-else class="list-page__body">
      <DiaryItem
        v-for="item in list"
        :key="item.id"
        :diary="item"
        @click="openDetail"
        @toggle-favorite="onToggleFavorite"
      />

      <uni-load-more
        v-if="list.length"
        :status="loading ? 'loading' : hasMore ? 'more' : 'noMore'"
        :content-text="{
          contentdown: '上拉翻阅更早手记',
          contentrefresh: '正在翻页…',
          contentnomore: '— 已至卷末 —',
        }"
      />

      <EmptyState
        v-if="showEmpty"
        :variant="filterSummary ? 'search' : 'journal'"
        :title="emptyTitle"
        :description="emptyDesc"
        :action-text="filterSummary ? '清除筛选' : '提笔写第一篇'"
        @action="filterSummary ? resetFilters() : createDiary()"
      />
    </view>
  </view>
</template>

<style scoped lang="scss">
.list-page {
  min-height: 100vh;
  padding-bottom: calc(var(--window-bottom, 0px) + 80rpx);
  background-color: $dm-bg;
}

.list-page__toolbar {
  position: sticky;
  top: 0;
  z-index: 10;
  padding: $dm-space-sm $dm-space-lg $dm-space-sm;
  background-color: $dm-bg;
  border-bottom: 1rpx solid $dm-line;
  margin-bottom: $dm-space-md;
}

.list-page__top-row {
  display: flex;
  align-items: center;
}

.list-page__search {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  height: 76rpx;
  padding: 0 10rpx 0 20rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-sm;
}

.list-page__search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  margin: 0 10rpx;
  font-size: 25rpx;
  color: $dm-ink;
}

.list-page__search-clear {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44rpx;
  height: 44rpx;
  flex-shrink: 0;
}

.list-page__search-btn {
  padding: 10rpx 20rpx;
  margin-left: 4rpx;
  background-color: $dm-surface-muted;
  border: 1rpx solid $dm-line-strong;
  border-radius: 6rpx;
  flex-shrink: 0;
}

.list-page__search-btn.is-active {
  background-color: $dm-ink-btn;
  border-color: $dm-ink-btn;
}

.list-page__search-btn-text {
  font-size: 22rpx;
  font-weight: 500;
  color: $dm-subtle;
}

.list-page__search-btn.is-active .list-page__search-btn-text {
  color: #fbf8f1;
}

.list-page__write {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 76rpx;
  padding: 0 24rpx;
  margin-left: 14rpx;
  background-color: $dm-ink-btn;
  border-radius: $dm-radius-sm;
  flex-shrink: 0;
}

.list-page__write-text {
  margin-left: 8rpx;
  font-size: 24rpx;
  font-weight: 500;
  letter-spacing: 1rpx;
  color: #fbf8f1;
}

.list-page__filters {
  display: flex;
  flex-wrap: wrap;
  margin-top: $dm-space-md;
}

.list-page__chip {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  height: 56rpx;
  padding: 0 18rpx;
  margin: 0 12rpx 12rpx 0;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-sm;
  white-space: nowrap;
}

.list-page__chip.is-active {
  background-color: $dm-primary-soft;
  border-color: $dm-primary;
}

.list-page__chip-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 8rpx;
  border-radius: 6rpx;
  flex-shrink: 0;
}

.list-page__chip-text {
  font-size: 23rpx;
  color: $dm-subtle;
  white-space: nowrap;
}

.list-page__chip-text--gap {
  margin-left: 6rpx;
}

.list-page__chip.is-active .list-page__chip-text {
  color: $dm-primary-dark;
  font-weight: 600;
}

.list-page__summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4rpx 0 8rpx;
}

.list-page__summary-text {
  font-size: 22rpx;
  color: $dm-muted;
}

.list-page__summary-reset {
  font-size: 22rpx;
  font-weight: 500;
  color: $dm-primary;
}

.list-page__body {
  padding: 0 $dm-space-lg;
}
</style>
