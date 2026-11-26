<script setup>
import { ref } from 'vue'

const title = ref('DiaryMemo')
</script>

<template>
  <view class="dm-page">
    <view class="dm-card">
      <text class="dm-title">{{ title }}</text>
    </view>
  </view>
</template>
