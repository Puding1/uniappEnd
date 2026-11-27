<script setup>
import { computed, ref } from 'vue'
import { onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app'
import DiaryItem from '@/components/diary-item/diary-item.vue'
import EmptyState from '@/components/empty-state/empty-state.vue'
import { DIARY_PAGE_SIZE } from '@/constants/diary.js'
import { MOODS } from '@/constants/mood.js'
import { listDiaries, updateDiary } from '@/services/diary.js'
import { describeFilters } from '@/utils/diaryQuery.js'

const keyword = ref('')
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
const showEmpty = computed(() => initialized.value && !loading.value && !list.value.length)
const emptyTitle = computed(() =>
  filterSummary.value ? '没有匹配的日记' : '还没有日记'
)
const emptyDesc = computed(() =>
  filterSummary.value ? `当前筛选：${filterSummary.value}` : '记录下今天发生的事，从第一篇开始'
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

function onSearch() {
  refresh()
}

function onClearSearch() {
  keyword.value = ''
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
    uni.showToast({ title: diary.isFavorite ? '已收藏' : '已取消收藏', icon: 'none' })
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

onShow(() => {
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
      <uni-search-bar
        v-model="keyword"
        placeholder="搜索标题或正文"
        cancel-button="none"
        :radius="100"
        @confirm="onSearch"
        @clear="onClearSearch"
      />

      <scroll-view class="list-page__moods" scroll-x :show-scrollbar="false">
        <view class="list-page__mood-row">
          <view
            v-for="item in MOODS"
            :key="item.value"
            :class="['list-page__chip', mood === item.value ? 'is-active' : '']"
            @click="setMood(item.value)"
          >
            <text class="list-page__chip-emoji">{{ item.emoji }}</text>
            <text class="list-page__chip-text">{{ item.label }}</text>
          </view>

          <view
            :class="['list-page__chip', favoriteOnly ? 'is-active' : '']"
            @click="toggleFavoriteOnly"
          >
            <text class="list-page__chip-emoji">⭐</text>
            <text class="list-page__chip-text">收藏</text>
          </view>
        </view>
      </scroll-view>

      <view v-if="filterSummary" class="list-page__summary">
        <text class="list-page__summary-text">{{ filterSummary }}</text>
        <text class="list-page__summary-reset" @click="resetFilters">清除</text>
      </view>
    </view>

    <view v-if="loadError" class="list-page__body">
      <EmptyState
        icon="⚠️"
        title="加载失败"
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
          contentdown: '上拉加载更多',
          contentrefresh: '加载中…',
          contentnomore: '没有更多了',
        }"
      />

      <EmptyState
        v-if="showEmpty"
        :icon="filterSummary ? '🔍' : '📔'"
        :title="emptyTitle"
        :description="emptyDesc"
        :action-text="filterSummary ? '清除筛选' : '写第一篇日记'"
        @action="filterSummary ? resetFilters() : createDiary()"
      />
    </view>

    <view class="list-page__fab" @click="createDiary">
      <uni-icons type="plusempty" size="26" color="#ffffff" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.list-page {
  min-height: 100vh;
  padding-bottom: 160rpx;
  background-color: $dm-bg;
}

.list-page__toolbar {
  position: sticky;
  top: 0;
  z-index: 10;
  padding: $dm-space-sm $dm-space-lg $dm-space-md;
  background-color: $dm-bg;
}

.list-page__moods {
  margin-top: $dm-space-md;
  white-space: nowrap;
}

.list-page__mood-row {
  display: flex;
}

.list-page__chip {
  display: flex;
  align-items: center;
  padding: 8rpx 20rpx;
  margin-right: $dm-space-sm;
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
  border-radius: 999rpx;
}

.list-page__chip.is-active {
  background-color: $dm-primary-soft;
  border-color: $dm-primary;
}

.list-page__chip-emoji {
  font-size: 22rpx;
  margin-right: 6rpx;
}

.list-page__chip-text {
  font-size: 24rpx;
  color: $dm-subtle;
}

.list-page__chip.is-active .list-page__chip-text {
  color: $dm-primary;
  font-weight: 500;
}

.list-page__summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: $dm-space-sm;
}

.list-page__summary-text {
  font-size: 22rpx;
  color: $dm-muted;
}

.list-page__summary-reset {
  font-size: 22rpx;
  color: $dm-primary;
}

.list-page__body {
  padding: 0 $dm-space-lg;
}

.list-page__fab {
  position: fixed;
  right: $dm-space-lg;
  bottom: 140rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 104rpx;
  height: 104rpx;
  background: linear-gradient(135deg, #e8734a 0%, #f0a24d 100%);
  border-radius: 50%;
  box-shadow: 0 12rpx 32rpx rgba(232, 115, 74, 0.4);
}
</style>
