/**
 * 天气数据组合式函数：统一管理加载态、错误态与手动切换城市。
 * 首页与写日记页复用同一份逻辑。
 */
import { computed, ref } from 'vue'
import { loadWeather, loadWeatherByCity } from '@/services/weather.js'

export function useWeather() {
  const weather = ref(null)
  const loading = ref(false)
  const error = ref('')
  const cityPickerVisible = ref(false)

  const isEmpty = computed(() => !weather.value)

  async function refresh({ force = false } = {}) {
    if (loading.value) return

    loading.value = true
    error.value = ''
    try {
      weather.value = await loadWeather({ force })
    } catch (err) {
      console.error('[useWeather] 获取天气失败', err)
      error.value = err?.message || '天气获取失败'
    } finally {
      loading.value = false
    }
  }

  async function pickCity(city) {
    loading.value = true
    error.value = ''
    try {
      weather.value = await loadWeatherByCity(city)
      uni.showToast({ title: `已切换到${weather.value.city}`, icon: 'none' })
    } catch (err) {
      console.error('[useWeather] 切换城市失败', err)
      error.value = err?.message || '天气获取失败'
      uni.showToast({ title: '切换城市失败', icon: 'none' })
    } finally {
      loading.value = false
    }
  }

  function openCityPicker() {
    cityPickerVisible.value = true
  }

  /** 天气快照：写日记时存入云数据库，历史记录保留当时天气 */
  function snapshot() {
    if (!weather.value) return null

    return {
      city: weather.value.city,
      weatherCode: weather.value.weatherCode,
      temperature: Number.isFinite(weather.value.temperature)
        ? Math.round(weather.value.temperature)
        : null,
    }
  }

  return {
    weather,
    loading,
    error,
    isEmpty,
    cityPickerVisible,
    refresh,
    pickCity,
    openCityPicker,
    snapshot,
  }
}
