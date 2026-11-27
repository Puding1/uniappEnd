<script setup>
import { computed, ref } from 'vue'
import { searchCities } from '@/services/weather.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
})
const emit = defineEmits(['update:visible', 'select'])

const keyword = ref('')
const results = ref([])
const loading = ref(false)
const searched = ref(false)

const canSearch = computed(() => keyword.value.trim().length > 0)

function close() {
  emit('update:visible', false)
}

async function onSearch() {
  if (!canSearch.value || loading.value) return

  loading.value = true
  try {
    results.value = await searchCities(keyword.value)
    searched.value = true
    if (!results.value.length) {
      uni.showToast({ title: '未找到该城市', icon: 'none' })
    }
  } catch (error) {
    console.error('[city-picker] 搜索城市失败', error)
    uni.showToast({ title: '城市搜索失败，请检查网络', icon: 'none' })
  } finally {
    loading.value = false
  }
}

function onSelect(city) {
  emit('select', city)
  close()
}

function onQuickPick(name) {
  keyword.value = name
  onSearch()
}
</script>

<template>
  <view v-if="visible" class="city-picker">
    <view class="city-picker__mask" @click="close" />

    <view class="city-picker__panel">
      <view class="city-picker__head">
        <text class="city-picker__title">选择城市</text>
        <uni-icons type="closeempty" size="20" color="#949cad" @click="close" />
      </view>

      <uni-search-bar
        v-model="keyword"
        placeholder="输入城市名，如 广州"
        cancel-button="none"
        :radius="100"
        @confirm="onSearch"
        @clear="results = []"
      />

      <view class="city-picker__quick">
        <text
          v-for="city in ['北京', '上海', '广州', '深圳', '杭州']"
          :key="city"
          class="city-picker__chip"
          @click="onQuickPick(city)"
        >
          {{ city }}
        </text>
      </view>

      <view v-if="loading" class="city-picker__tip">
        <text class="city-picker__tip-text">搜索中…</text>
      </view>

      <scroll-view v-else class="city-picker__list" scroll-y>
        <view
          v-for="city in results"
          :key="`${city.latitude}-${city.longitude}`"
          class="city-picker__item"
          @click="onSelect(city)"
        >
          <view class="city-picker__item-main">
            <text class="city-picker__item-name">{{ city.name }}</text>
            <text class="city-picker__item-sub">
              {{ [city.admin1, city.country].filter(Boolean).join(' · ') }}
            </text>
          </view>
          <uni-icons type="right" size="14" color="#c9ced9" />
        </view>

        <view v-if="searched && !results.length" class="city-picker__tip">
          <text class="city-picker__tip-text">没有匹配的城市，换个关键词试试</text>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.city-picker {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  /* 必须高于 uni-app 内置 TabBar 的层级，否则弹层底部会被 TabBar 拦截点击 */
  z-index: 1000;
}

.city-picker__mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: rgba(31, 35, 41, 0.45);
}

.city-picker__panel {
  position: absolute;
  right: 0;
  /* --window-bottom 为 TabBar 高度，非 Tab 页为 0，保证弹层不被 TabBar 遮挡 */
  bottom: var(--window-bottom, 0);
  left: 0;
  max-height: 78vh;
  padding: $dm-space-lg;
  background-color: $dm-card;
  border-radius: $dm-radius-lg $dm-radius-lg 0 0;
}

.city-picker__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $dm-space-md;
}

.city-picker__title {
  font-size: 32rpx;
  font-weight: 600;
  color: $dm-ink;
}

.city-picker__quick {
  display: flex;
  flex-wrap: wrap;
  margin: $dm-space-md 0;
}

.city-picker__chip {
  padding: 8rpx 24rpx;
  margin: 0 $dm-space-sm $dm-space-sm 0;
  font-size: 24rpx;
  color: $dm-primary;
  background-color: $dm-primary-soft;
  border-radius: 999rpx;
}

.city-picker__list {
  max-height: 46vh;
}

.city-picker__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $dm-space-md 0;
  border-bottom: 1rpx solid $dm-line;
}

.city-picker__item-main {
  display: flex;
  flex-direction: column;
}

.city-picker__item-name {
  font-size: 28rpx;
  color: $dm-ink;
}

.city-picker__item-sub {
  font-size: 22rpx;
  color: $dm-muted;
}

.city-picker__tip {
  padding: $dm-space-lg 0;
  text-align: center;
}

.city-picker__tip-text {
  font-size: 24rpx;
  color: $dm-muted;
}
</style>
