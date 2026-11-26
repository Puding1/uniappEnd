<script setup>
import { onLaunch } from '@dcloudio/uni-app'

onLaunch(() => {
  console.info('[DiaryMemo] App launched')
})
</script>

<style lang="scss">
/* 全局样式：基础排版与通用工具类，页面级样式在各自 SFC 中定义 */
page {
  background-color: $dm-bg;
  color: $dm-ink;
  font-size: 28rpx;
  line-height: 1.6;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'PingFang SC',
    'Microsoft YaHei', sans-serif;
}

view,
text {
  box-sizing: border-box;
}

.dm-page {
  min-height: 100vh;
  padding: $dm-space-lg;
}

.dm-card {
  background-color: $dm-card;
  border-radius: $dm-radius-lg;
  box-shadow: 0 8rpx 30rpx rgba(47, 53, 66, 0.06);
  padding: $dm-space-lg;
}

.dm-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.dm-between {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.dm-muted {
  color: $dm-muted;
  font-size: 24rpx;
}

.dm-title {
  font-size: 32rpx;
  font-weight: 600;
}

.dm-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
