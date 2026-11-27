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
const weatherSource = ref(null)
const submitting = ref(false)
const pageLoading = ref(false)
const errorMessage = ref('')

const isEdit = computed(() => Boolean(diaryId.value))
const titleCount = computed(() => `${form.title.length}/${DIARY_TITLE_MAX}`)
const contentCount = computed(() => `${form.content.length}/${DIARY_CONTENT_MAX}`)
const canSubmit = computed(
  () => !submitting.value && form.title.trim().length > 0 && form.content.trim().length > 0
)

async function loadDiary() {
  if (!isEdit.value) {
    // 新建时用当前天气作为快照来源
    weatherSource.value = weather.value
    refreshWeather()
    return
  }

  pageLoading.value = true
  try {
    const detail = await getDiaryById(diaryId.value)
    if (!detail) {
      errorMessage.value = '日记不存在或已被删除'
      return
    }

    form.title = detail.title === '无标题' ? '' : detail.title
    form.content = detail.content
    form.mood = detail.mood
    form.isFavorite = detail.isFavorite
    weatherSource.value = detail.weather ? { ...detail.weather } : null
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

function toggleFavorite() {
  form.isFavorite = !form.isFavorite
}

function onWeatherRefresh() {
  refreshWeather({ force: true })
  // 快照跟随最新天气
  setTimeout(() => {
    weatherSource.value = weather.value
  }, 0)
}

async function submit() {
  const message = validateDiaryForm(form)
  if (message) {
    uni.showToast({ title: message, icon: 'none' })
    return
  }
  if (submitting.value) return

  submitting.value = true
  uni.showLoading({ title: isEdit.value ? '保存中' : '发布中', mask: true })

  try {
    if (isEdit.value) {
      await updateDiary(diaryId.value, form)
    } else {
      await createDiary(form, weatherSnapshot() || snapshotFromSource())
    }
    uni.hideLoading()
    uni.showToast({ title: isEdit.value ? '已保存' : '已发布', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 500)
  } catch (error) {
    uni.hideLoading()
    uni.showToast({ title: error.message, icon: 'none' })
  } finally {
    submitting.value = false
  }
}

/** 编辑页天气卡片可能没有拉取过天气，这里回退到已加载的日记快照 */
function snapshotFromSource() {
  const source = weatherSource.value
  if (!source || !source.city) return null

  return {
    city: source.city,
    weatherCode: Number.isFinite(source.weatherCode) ? source.weatherCode : null,
    temperature: Number.isFinite(source.temperature) ? source.temperature : null,
  }
}

function cancel() {
  uni.navigateBack()
}

onLoad((options) => {
  diaryId.value = options?.id || ''
  if (diaryId.value) {
    uni.setNavigationBarTitle({ title: '编辑日记' })
  }
  loadDiary()
})
</script>

<template>
  <view class="edit-page">
    <view v-if="pageLoading" class="edit-page__tip">
      <text class="edit-page__tip-text">加载中…</text>
    </view>

    <template v-else>
      <view v-if="errorMessage" class="edit-page__error">
        <text class="edit-page__error-text">{{ errorMessage }}</text>
      </view>

      <!-- 天气快照：只读展示，防止误改 -->
      <view class="edit-page__weather">
        <WeatherCard
          v-if="!isEdit"
          :weather="weather"
          :loading="weatherLoading"
          :error="weatherError"
          compact
          @refresh="onWeatherRefresh"
          @pick-city="openCityPicker"
        />
        <view v-else class="edit-page__snapshot">
          <uni-icons type="cloud" size="14" color="#949cad" />
          <text class="edit-page__snapshot-text">
            {{
              weatherSource?.city
                ? `创建时天气：${weatherSource.city} ${
                    Number.isFinite(weatherSource.temperature) ? weatherSource.temperature + '°C' : ''
                  }`.trim()
                : '这篇日记没有记录天气'
            }}
          </text>
        </view>
      </view>

      <view class="edit-page__card">
        <view class="edit-page__field">
          <text class="edit-page__label">标题</text>
          <input
            v-model="form.title"
            class="edit-page__input"
            :maxlength="DIARY_TITLE_MAX"
            placeholder="给今天起个标题"
            placeholder-class="edit-page__placeholder"
          />
          <text class="edit-page__counter">{{ titleCount }}</text>
        </view>

        <view class="edit-page__field edit-page__field--column">
          <view class="edit-page__label-row">
            <text class="edit-page__label">正文</text>
            <text class="edit-page__counter">{{ contentCount }}</text>
          </view>
          <textarea
            v-model="form.content"
            class="edit-page__textarea"
            :maxlength="DIARY_CONTENT_MAX"
            placeholder="今天发生了什么？"
            placeholder-class="edit-page__placeholder"
            :auto-height="false"
          />
        </view>

        <view class="edit-page__field edit-page__field--column">
          <text class="edit-page__label">今天的心情</text>
          <view class="edit-page__moods">
            <view
              v-for="item in MOODS"
              :key="item.value"
              :class="['edit-page__mood', form.mood === item.value ? 'is-active' : '']"
              @click="selectMood(item.value)"
            >
              <text class="edit-page__mood-emoji">{{ item.emoji }}</text>
              <text class="edit-page__mood-label">{{ item.label }}</text>
            </view>
          </view>
        </view>

        <view class="edit-page__field edit-page__field--row" @click="toggleFavorite">
          <view class="edit-page__favorite">
            <text class="edit-page__label">加入收藏</text>
            <text class="edit-page__hint">收藏的日记可以在列表页快速筛选</text>
          </view>
          <switch
            :checked="form.isFavorite"
            color="#E8734A"
            style="transform: scale(0.8)"
            @change="form.isFavorite = $event.detail.value"
          />
        </view>
      </view>

      <view class="edit-page__actions">
        <view class="edit-page__btn edit-page__btn--ghost" @click="cancel">
          <text class="edit-page__btn-text edit-page__btn-text--ghost">取消</text>
        </view>
        <view
          :class="['edit-page__btn', 'edit-page__btn--primary', canSubmit ? '' : 'is-disabled']"
          @click="submit"
        >
          <text class="edit-page__btn-text">{{ isEdit ? '保存修改' : '保存日记' }}</text>
        </view>
      </view>
    </template>

    <CityPicker v-model:visible="cityPickerVisible" @select="pickCity" />
  </view>
</template>

<style scoped lang="scss">
.edit-page {
  min-height: 100vh;
  padding: $dm-space-lg;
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
  background-color: #fdeceb;
  border-radius: $dm-radius-md;
}

.edit-page__error-text {
  font-size: 24rpx;
  color: $dm-danger;
}

.edit-page__weather {
  margin-bottom: $dm-space-lg;
}

.edit-page__snapshot {
  display: flex;
  align-items: center;
  padding: $dm-space-md $dm-space-lg;
  background-color: $dm-card;
  border-radius: $dm-radius-md;
  border: 1rpx dashed $dm-line;
}

.edit-page__snapshot-text {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: $dm-muted;
}

.edit-page__card {
  padding: $dm-space-lg;
  background-color: $dm-card;
  border-radius: $dm-radius-lg;
  box-shadow: 0 8rpx 30rpx rgba(47, 53, 66, 0.06);
}

.edit-page__field {
  padding: $dm-space-md 0;
  border-bottom: 1rpx solid $dm-line;
}

.edit-page__field--column {
  display: flex;
  flex-direction: column;
}

.edit-page__field--row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: none;
}

.edit-page__field:last-child {
  border-bottom: none;
}

.edit-page__label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.edit-page__label {
  font-size: 26rpx;
  font-weight: 600;
  color: $dm-ink;
}

.edit-page__hint {
  display: block;
  margin-top: 4rpx;
  font-size: 20rpx;
  color: $dm-muted;
}

.edit-page__input {
  margin-top: $dm-space-sm;
  font-size: 30rpx;
  color: $dm-ink;
  height: 72rpx;
}

.edit-page__placeholder {
  color: #c0c5d0;
}

.edit-page__counter {
  display: block;
  margin-top: 4rpx;
  font-size: 20rpx;
  color: $dm-muted;
  text-align: right;
}

.edit-page__textarea {
  width: 100%;
  height: 360rpx;
  margin-top: $dm-space-sm;
  padding: $dm-space-md;
  font-size: 28rpx;
  line-height: 1.7;
  color: $dm-ink;
  background-color: #fbf9f5;
  border-radius: $dm-radius-md;
  box-sizing: border-box;
}

.edit-page__moods {
  display: flex;
  flex-wrap: wrap;
  margin-top: $dm-space-sm;
}

.edit-page__mood {
  display: flex;
  align-items: center;
  padding: 8rpx 22rpx;
  margin: 0 $dm-space-sm $dm-space-sm 0;
  background-color: #fbf9f5;
  border: 1rpx solid transparent;
  border-radius: 999rpx;
}

.edit-page__mood.is-active {
  background-color: $dm-primary-soft;
  border-color: $dm-primary;
}

.edit-page__mood-emoji {
  font-size: 24rpx;
  margin-right: 6rpx;
}

.edit-page__mood-label {
  font-size: 24rpx;
  color: $dm-subtle;
}

.edit-page__mood.is-active .edit-page__mood-label {
  color: $dm-primary;
  font-weight: 500;
}

.edit-page__favorite {
  display: flex;
  flex-direction: column;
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
  height: 92rpx;
  border-radius: $dm-radius-md;
}

.edit-page__btn--ghost {
  margin-right: $dm-space-md;
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
}

.edit-page__btn--primary {
  background: linear-gradient(135deg, #e8734a 0%, #f0a24d 100%);
}

.edit-page__btn--primary.is-disabled {
  opacity: 0.5;
}

.edit-page__btn-text {
  font-size: 28rpx;
  color: #ffffff;
}

.edit-page__btn-text--ghost {
  color: $dm-subtle;
}
</style>
