<script setup>
import { onLaunch } from '@dcloudio/uni-app'

onLaunch(() => {
  console.info('[DiaryMemo] App launched')
})
</script>

<style lang="scss">
/* 全局样式：纸本底色、基础墨色排版与通用工具类 */
page {
  background-color: $dm-bg;
  color: $dm-ink;
  font-size: 28rpx;
  line-height: 1.65;
  font-family: $dm-font-sans;
  -webkit-font-smoothing: antialiased;
}

view,
text,
image,
input,
textarea {
  box-sizing: border-box;
}

.dm-page {
  min-height: 100vh;
  padding: $dm-space-lg;
}

.dm-card {
  background-color: $dm-card;
  border: 1rpx solid $dm-line;
  border-radius: $dm-radius-lg;
  box-shadow: 0 6rpx 20rpx rgba(36, 33, 29, 0.04);
  padding: $dm-space-lg;
}

.dm-serif {
  font-family: $dm-font-serif;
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
  font-family: $dm-font-serif;
  font-size: 34rpx;
  font-weight: 600;
  letter-spacing: 0.5rpx;
}

.dm-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 统一 H5 顶部导航栏为纸本衬线墨色，消除系统纯黑粗体割裂感 */
uni-page-head .uni-page-head {
  background-color: $dm-bg !important;
  border-bottom: 1rpx solid $dm-line;
}

uni-page-head .uni-page-head__title {
  font-family: $dm-font-serif !important;
  font-size: 32rpx !important;
  font-weight: 600 !important;
  letter-spacing: 1rpx;
  color: $dm-ink !important;
}

uni-page-head .uni-btn-icon {
  color: $dm-ink !important;
}
</style>
