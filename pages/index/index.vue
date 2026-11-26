<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import CityPicker from '@/components/city-picker/city-picker.vue'
import WeatherCard from '@/components/weather-card/weather-card.vue'
import { useWeather } from '@/composables/useWeather.js'

const {
  weather,
  loading,
  error,
  cityPickerVisible,
  refresh,
  pickCity,
  openCityPicker,
} = useWeather()

const firstLoad = ref(true)

onShow(() => {
  // 首次进入强制拉取；之后回到页面命中 10 分钟缓存，避免重复请求
  refresh({ force: firstLoad.value })
  firstLoad.value = false
})
</script>

<template>
  <view class="home">
    <WeatherCard
      :weather="weather"
      :loading="loading"
      :error="error"
      @refresh="refresh"
      @pick-city="openCityPicker"
    />

    <CityPicker v-model:visible="cityPickerVisible" @select="pickCity" />
  </view>
</template>

<style scoped lang="scss">
.home {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 28rpx) $dm-space-lg $dm-space-xl;
  background-color: $dm-bg;
}
</style>
