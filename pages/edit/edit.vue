<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import CityPicker from '@/components/city-picker/city-picker.vue'
import WeatherCard from '@/components/weather-card/weather-card.vue'
import { useWeather } from '@/composables/useWeather.js'
import { DIARY_CONTENT_MAX, DIARY_TITLE_MAX } from '@/constants/diary.js'
import { MOODS, DEFAULT_MOOD } from '@/constants/mood.js'
import { createDiary, getDiaryById, updateDiary } from '@/services/diary.js'
import { validateDiaryForm } from '@/utils/validator.js'
import { getWeatherArtwork, getWeatherLabel } from '@/utils/weatherCode.js'

const {
  weather,
  loading: weatherLoading,
  error: weatherError,
  cityPickerVisible,
  refresh: refreshWeather,
  pickCity,
  openCityPicker,
  snapshot: weatherSnapshot,
} = useWeather()

const form = reactive({
  title: '',
  content: '',
  mood: DEFAULT_MOOD,
  isFavorite: false,
})

const diaryId = ref('')
/** 编辑模式下保留日记原有天气快照，不被当前天气覆盖 */
const savedWeather = ref(null)
const submitting = ref(false)
const pageLoading = ref(false)
const errorMessage = ref('')

const isEdit = computed(() => Boolean(diaryId.value))
const titleCount = computed(() => `${form.title.length}/${DIARY_TITLE_MAX}`)
const contentCount = computed(() => `${form.content.length} / ${DIARY_CONTENT_MAX} 字`)
const canSubmit = computed(
  () => !submitting.value && form.title.trim().length > 0 && form.content.trim().length > 0
)

const savedWeatherThumb = computed(() => getWeatherArtwork(savedWeather.value?.weatherCode))

const savedWeatherText = computed(() => {
  const saved = savedWeather.value
  if (!saved?.city) return '创建时未记录天气快照'

  const temperature = Number.isFinite(saved.temperature) ? ` ${Math.round(saved.temperature)}°C` : ''
  const cond = Number.isFinite(saved.weatherCode) ? ` · ${getWeatherLabel(saved.weatherCode)}` : ''
  return `${saved.city}${temperature}${cond}`
})

async function loadDiary() {
  if (!isEdit.value) {
    refreshWeather()
    return
  }

  pageLoading.value = true
  try {
    const detail = await getDiaryById(diaryId.value)
    if (!detail) {
      errorMessage.value = '手记不存在或已被删除'
      return
    }

    form.title = detail.title === '无标题' ? '' : detail.title
    form.content = detail.content
    form.mood = detail.mood
    form.isFavorite = detail.isFavorite
    savedWeather.value = detail.weather ? { ...detail.weather } : null
  } catch (error) {
    console.error('[edit] 加载日记失败', error)
    errorMessage.value = error.message
  } finally {
    pageLoading.value = false
  }
}

function selectMood(value) {
  form.mood = value
}

function toggleFavoriteSwitch() {
  form.isFavorite = !form.isFavorite
}

async function submit() {
  const message = validateDiaryForm(form)
  if (message) {
    uni.showToast({ title: message, icon: 'none' })
    return
  }
  if (submitting.value) return

  submitting.value = true
  uni.showLoading({ title: isEdit.value ? '保存中' : '封存中', mask: true })

  try {
    if (isEdit.value) {
      await updateDiary(diaryId.value, form)
    } else {
      await createDiary(form, weatherSnapshot())
    }
    uni.hideLoading()
    uni.showToast({ title: isEdit.value ? '已保存修订' : '已落笔归档', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 500)
  } catch (error) {
    uni.hideLoading()
    uni.showToast({ title: error.message, icon: 'none' })
  } finally {
    submitting.value = false
  }
}

function cancel() {
  uni.navigateBack()
}

onLoad((options) => {
  diaryId.value = options?.id || ''
  if (diaryId.value) {
    uni.setNavigationBarTitle({ title: '修订手记' })
  }
  loadDiary()
})
</script>

<template>
  <view class="edit-page">
    <view v-if="pageLoading" class="edit-page__tip">
      <text class="edit-page__tip-text">正在铺展信笺…</text>
    </view>

    <template v-else>
      <view v-if="errorMessage" class="edit-page__error">
        <text class="edit-page__error-text">{{ errorMessage }}</text>
      </view>

      <!-- 天气快照：新增时展示实时窗景邮戳，编辑时只读展示历史快照 -->
      <view class="edit-page__weather">
        <WeatherCard
          v-if="!isEdit"
          :weather="weather"
          :loading="weatherLoading"
          :error="weatherError"
          compact
          @refresh="refreshWeather({ force: true })"
          @pick-city="openCityPicker"
        />
        <view v-else class="edit-page__snapshot">
          <image class="edit-page__snapshot-thumb" :src="savedWeatherThumb" mode="aspectFill" />
          <view class="edit-page__snapshot-body">
            <text class="edit-page__snapshot-label">历史天色存档（编辑不覆盖原天气）</text>
            <text class="edit-page__snapshot-text">{{ savedWeatherText }}</text>
          </view>
        </view>
      </view>

      <!-- 沉浸信笺书写区 -->
      <view class="edit-page__paper">
        <view class="edit-page__title-box">
          <input
            v-model="form.title"
            class="edit-page__title-input"
            :maxlength="DIARY_TITLE_MAX"
            placeholder="为今天落一个题目…"
            placeholder-class="edit-page__placeholder"
          />
          <text class="edit-page__title-count">{{ titleCount }}</text>
        </view>

        <textarea
          v-model="form.content"
          class="edit-page__textarea"
          :maxlength="DIARY_CONTENT_MAX"
          placeholder="写下此刻的见闻、思绪或窗外的微风…"
          placeholder-class="edit-page__placeholder"
          :auto-height="true"
        />

        <view class="edit-page__paper-foot">
          <text class="edit-page__paper-hint">纸本手记 · 自动保存段落换行</text>
          <text class="edit-page__counter">{{ contentCount }}</text>
        </view>
      </view>

      <!-- 手绘心绪印章选择面板 -->
      <view class="edit-page__panel">
        <view class="edit-page__panel-head">
          <text class="edit-page__section-title">此刻心绪</text>
          <text class="edit-page__section-sub">选择一枚植物与器物印章</text>
        </view>

        <view class="edit-page__mood-grid">
          <view
            v-for="item in MOODS"
            :key="item.value"
            :class="['edit-page__mood-card', form.mood === item.value ? 'is-active' : '']"
            @click="selectMood(item.value)"
          >
            <image class="edit-page__mood-art" :src="item.icon" mode="aspectFill" />
            <text class="edit-page__mood-name">{{ item.label }}</text>
          </view>
        </view>

        <view class="edit-page__fav-row" @click="toggleFavoriteSwitch">
          <view class="edit-page__favorite">
            <text class="edit-page__fav-title">收入珍藏夹</text>
            <text class="edit-page__fav-hint">标记后可在手记目录「珍藏」中单独检阅</text>
          </view>
          <view
            :class="['edit-page__toggle', form.isFavorite ? 'is-on' : '']"
            role="switch"
            :aria-checked="form.isFavorite"
          >
            <view class="edit-page__toggle-thumb" />
          </view>
        </view>
      </view>

      <view class="edit-page__actions">
        <view class="edit-page__btn edit-page__btn--ghost" @click="cancel">
          <text class="edit-page__btn-text edit-page__btn-text--ghost">搁笔返回</text>
        </view>
        <view
          :class="['edit-page__btn', 'edit-page__btn--primary', canSubmit ? '' : 'is-disabled']"
          @click="submit"
        >
          <text class="edit-page__btn-text">{{ isEdit ? '保存修订' : '落笔归档' }}</text>
        </view>
      </view>
    </template>

    <CityPicker v-model:visible="cityPickerVisible" @select="pickCity" />
  </view>
</template>

<style scoped lang="scss">
.edit-page {
  min-height: 100vh;
  padding: $dm-space-lg $dm-space-lg 80rpx;
  background-color: $dm-bg;
}

.edit-page__tip {
  padding: 120rpx 0;
  text-align: center;
}

.edit-page__tip-text {
  font-size: 26rpx;
  color: $dm-muted;
}

.edit-page__error {
  padding: $dm-space-md;
  margin-bottom: $dm-space-md;
  background-color: #f9e8e6;
  border: 1rpx solid #e6bfb9;
  border-radius: $dm-radius-sm;
}

.edit-page__error-text {
  font-size: 24rpx;
  color: $dm-danger;
}

.edit-page__weather {
  margin-bottom: $dm-space-md;
}

.edit-page__snapshot {
  display: flex;
  align-items: center;
  padding: 14rpx 18rpx;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-md;
}

.edit-page__snapshot-thumb {
  width: 96rpx;
  height: 72rpx;
  border-radius: $dm-radius-sm;
  flex-shrink: 0;
}

.edit-page__snapshot-body {
  margin-left: $dm-space-md;
}

.edit-page__snapshot-label {
  display: block;
  font-size: 20rpx;
  color: $dm-muted;
}

.edit-page__snapshot-text {
  display: block;
  margin-top: 4rpx;
  font-size: 25rpx;
  font-weight: 600;
  color: $dm-ink;
}

/* 信笺纸面 */
.edit-page__paper {
  padding: $dm-space-lg;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
  border-radius: $dm-radius-lg;
  box-shadow: 0 8rpx 24rpx rgba(36, 33, 29, 0.04);
}

.edit-page__title-box {
  display: flex;
  align-items: center;
  padding-bottom: $dm-space-md;
  border-bottom: 1rpx solid $dm-line;
}

.edit-page__title-input {
  flex: 1;
  height: 72rpx;
  font-family: $dm-font-serif;
  font-size: 36rpx;
  font-weight: 600;
  color: $dm-ink;
}

.edit-page__title-count {
  margin-left: 12rpx;
  font-size: 21rpx;
  color: $dm-faint;
}

.edit-page__placeholder {
  color: #b5ab9c;
  font-weight: 400;
}

.edit-page__textarea {
  width: 100%;
  min-height: 300rpx;
  margin-top: $dm-space-md;
  margin-bottom: $dm-space-md;
  font-size: 29rpx;
  line-height: 1.85;
  color: $dm-ink;
  background-color: transparent;
}

.edit-page__paper-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: $dm-space-sm;
  border-top: 1rpx dashed $dm-line;
}

.edit-page__paper-hint {
  font-size: 21rpx;
  color: $dm-faint;
}

.edit-page__counter {
  font-size: 21rpx;
  color: $dm-muted;
}

/* 心绪印章面板 */
.edit-page__panel {
  margin-top: $dm-space-md;
  padding: $dm-space-lg;
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-lg;
}

.edit-page__panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.edit-page__section-title {
  font-family: $dm-font-serif;
  font-size: 30rpx;
  font-weight: 600;
  color: $dm-ink;
}

.edit-page__section-sub {
  font-size: 21rpx;
  color: $dm-muted;
}

.edit-page__mood-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12rpx;
  margin-top: $dm-space-md;
}

@media screen and (max-width: 350px) {
  .edit-page__mood-grid {
    gap: 8rpx;
  }

  .edit-page__mood-card {
    padding: 10rpx 4rpx;
  }

  .edit-page__mood-art {
    width: 60rpx;
    height: 60rpx;
  }
}

.edit-page__mood-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14rpx 6rpx;
  background-color: $dm-paper;
  border: 2rpx solid $dm-line;
  border-radius: $dm-radius-md;
}

.edit-page__mood-card.is-active {
  background-color: $dm-primary-soft;
  border-color: $dm-primary;
}

.edit-page__mood-art {
  width: 72rpx;
  height: 72rpx;
  border-radius: 10rpx;
}

.edit-page__mood-name {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: $dm-subtle;
}

.edit-page__mood-card.is-active .edit-page__mood-name {
  font-weight: 600;
  color: $dm-primary-dark;
}

.edit-page__fav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: $dm-space-lg;
  padding-top: $dm-space-md;
  border-top: 1rpx solid $dm-line;
}

.edit-page__favorite {
  display: flex;
  flex-direction: column;
  padding-right: 16rpx;
}

.edit-page__fav-title {
  font-size: 27rpx;
  font-weight: 600;
  color: $dm-ink;
}

.edit-page__fav-hint {
  margin-top: 4rpx;
  font-size: 21rpx;
  color: $dm-muted;
}

/* 高对比纸本拨杆开关：关闭态轨道清晰可辨，开启态呈朱砂印泥色 */
.edit-page__toggle {
  position: relative;
  width: 92rpx;
  height: 52rpx;
  padding: 4rpx;
  background-color: #ddd5c5;
  border: 2rpx solid #b8ae9c;
  border-radius: 999rpx;
  flex-shrink: 0;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.edit-page__toggle.is-on {
  background-color: $dm-primary;
  border-color: $dm-primary-dark;
}

.edit-page__toggle-thumb {
  width: 40rpx;
  height: 40rpx;
  background-color: #fdfbf7;
  border-radius: 50%;
  box-shadow: 0 2rpx 6rpx rgba(36, 33, 29, 0.22);
  transform: translateX(0);
  transition: transform 0.18s ease;
}

.edit-page__toggle.is-on .edit-page__toggle-thumb {
  transform: translateX(40rpx);
}

.edit-page__actions {
  display: flex;
  margin-top: $dm-space-xl;
}

.edit-page__btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: $dm-radius-sm;
}

.edit-page__btn--ghost {
  flex: 0.65;
  margin-right: $dm-space-md;
  background-color: $dm-card;
  border: 1rpx solid $dm-line-strong;
}

.edit-page__btn--primary {
  background-color: $dm-ink-btn;
}

.edit-page__btn--primary.is-disabled {
  opacity: 0.42;
}

.edit-page__btn-text {
  font-size: 28rpx;
  font-weight: 500;
  letter-spacing: 1rpx;
  color: #fbf8f1;
}

.edit-page__btn-text--ghost {
  color: $dm-subtle;
}
</style>
