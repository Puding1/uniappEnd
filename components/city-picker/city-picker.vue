<script setup>
import { computed, ref, watch } from 'vue'
import { searchCities } from '@/services/weather.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
})
const emit = defineEmits(['update:visible', 'select'])

const keyword = ref('')
const inputKey = ref(0)
const results = ref([])
const loading = ref(false)
const searched = ref(false)

const QUICK_CITIES = ['北京', '上海', '广州', '深圳', '杭州', '成都', '南京', '武汉']

const canSearch = computed(() => keyword.value.trim().length > 0)

watch(
  () => props.visible,
  (open) => {
    if (open) {
      keyword.value = ''
      results.value = []
      searched.value = false
      inputKey.value += 1
    }
  }
)

function close() {
  emit('update:visible', false)
}

function onInput(event) {
  keyword.value = event?.detail?.value ?? ''
  if (!keyword.value.trim()) {
    results.value = []
    searched.value = false
  }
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
  inputKey.value += 1
  onSearch()
}

function clearSearch() {
  keyword.value = ''
  results.value = []
  searched.value = false
  inputKey.value += 1
}
</script>

<template>
  <view v-if="visible" class="city-picker">
    <view class="city-picker__mask" @click="close" />

    <view class="city-picker__panel">
      <view class="city-picker__handle" />

      <view class="city-picker__head">
        <view>
          <text class="city-picker__title">切换观测城市</text>
          <text class="city-picker__subtitle">选定后将实时更新窗景天气</text>
        </view>
        <view class="city-picker__close" @click="close">
          <uni-icons type="closeempty" size="18" color="#544e45" />
        </view>
      </view>

      <view class="city-picker__search">
        <uni-icons type="search" size="16" color="#766d61" />
        <input
          :key="inputKey"
          :value="keyword"
          class="city-picker__input"
          type="text"
          placeholder="输入城市名称，如 杭州 / 成都"
          confirm-type="search"
          @input="onInput"
          @confirm="onSearch"
        />
        <view v-if="keyword" class="city-picker__clear" @click="clearSearch">
          <uni-icons type="clear" size="16" color="#9c9284" />
        </view>
        <view class="city-picker__submit" @click="onSearch">
          <text class="city-picker__submit-text">查找</text>
        </view>
      </view>

      <!-- 未检索时展示常用城市网格；检索后收起并紧接展示匹配结果 -->
      <view v-if="!searched && !loading" class="city-picker__quick-wrap">
        <text class="city-picker__quick-label">常用观测城市</text>
        <view class="city-picker__quick">
          <view
            v-for="city in QUICK_CITIES"
            :key="city"
            class="city-picker__chip"
            @click="onQuickPick(city)"
          >
            <text class="city-picker__chip-text">{{ city }}</text>
          </view>
        </view>
      </view>

      <view v-if="loading" class="city-picker__tip">
        <text class="city-picker__tip-text">正在检索「{{ keyword }}」坐标…</text>
      </view>

      <view v-else-if="searched" class="city-picker__results">
        <view class="city-picker__results-head">
          <text class="city-picker__results-title">
            「{{ keyword }}」检索结果（{{ results.length }}）
          </text>
          <text class="city-picker__results-back" @click="clearSearch">返回常用城市</text>
        </view>

        <scroll-view class="city-picker__list" scroll-y>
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
            <text class="city-picker__item-pick">选定 ›</text>
          </view>

          <view v-if="!results.length" class="city-picker__tip">
            <text class="city-picker__tip-text">未找到匹配城市，请尝试输入标准城市名</text>
          </view>
        </scroll-view>
      </view>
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
  /* 高于内置 TabBar（z-index 998），抽屉贴合视口最底部以消除断层 */
  z-index: 1005;
}

.city-picker__mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: rgba(24, 21, 18, 0.56);
}

.city-picker__panel {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  max-height: 82vh;
  padding: $dm-space-md $dm-space-lg calc(var(--window-bottom, 0px) + 44rpx);
  background-color: $dm-paper;
  border-top: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-lg $dm-radius-lg 0 0;
  box-shadow: 0 -12rpx 36rpx rgba(24, 21, 18, 0.16);
}

.city-picker__handle {
  width: 72rpx;
  height: 8rpx;
  margin: 0 auto $dm-space-md;
  background-color: $dm-line-strong;
  border-radius: 999rpx;
}

.city-picker__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: $dm-space-md;
}

.city-picker__title {
  display: block;
  font-family: $dm-font-serif;
  font-size: 34rpx;
  font-weight: 600;
  color: $dm-ink;
}

.city-picker__subtitle {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: $dm-muted;
}

.city-picker__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-sm;
}

.city-picker__search {
  display: flex;
  align-items: center;
  height: 80rpx;
  padding: 0 12rpx 0 22rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-sm;
}

.city-picker__input {
  flex: 1;
  height: 76rpx;
  margin: 0 12rpx;
  font-size: 26rpx;
  color: $dm-ink;
}

.city-picker__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.city-picker__submit {
  padding: 10rpx 24rpx;
  margin-left: 8rpx;
  background-color: $dm-ink-btn;
  border-radius: 6rpx;
}

.city-picker__submit-text {
  font-size: 23rpx;
  color: #fbf8f1;
}

.city-picker__quick-wrap {
  margin-top: $dm-space-lg;
}

.city-picker__quick-label {
  display: block;
  margin-bottom: 14rpx;
  font-size: 22rpx;
  color: $dm-muted;
}

.city-picker__quick {
  display: flex;
  flex-wrap: wrap;
}

.city-picker__chip {
  padding: 12rpx 28rpx;
  margin: 0 14rpx 14rpx 0;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-sm;
}

.city-picker__chip-text {
  font-size: 25rpx;
  color: $dm-ink;
}

.city-picker__results {
  margin-top: $dm-space-md;
}

.city-picker__results-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12rpx;
  border-bottom: 1rpx dashed $dm-line-strong;
}

.city-picker__results-title {
  font-size: 22rpx;
  color: $dm-muted;
}

.city-picker__results-back {
  font-size: 22rpx;
  font-weight: 500;
  color: $dm-primary;
}

.city-picker__list {
  max-height: 44vh;
}

.city-picker__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 4rpx;
  border-bottom: 1rpx solid $dm-line;
}

.city-picker__item-main {
  display: flex;
  flex-direction: column;
}

.city-picker__item-name {
  font-size: 28rpx;
  font-weight: 500;
  color: $dm-ink;
}

.city-picker__item-sub {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: $dm-muted;
}

.city-picker__item-pick {
  font-size: 23rpx;
  font-weight: 500;
  color: $dm-primary;
}

.city-picker__tip {
  padding: $dm-space-xl 0;
  text-align: center;
}

.city-picker__tip-text {
  font-size: 24rpx;
  color: $dm-muted;
}
</style>
