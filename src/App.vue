<script setup lang="ts">
// 应用入口：Pinia 在 main.ts 注册；此处做一次启动初始化（拉菜品 + 识别登录态）
import { onLaunch } from '@dcloudio/uni-app'
import { useAppStore } from './stores/app'

onLaunch(() => {
  useAppStore().bootstrap()
})
</script>

<style>
page {
  min-height: 100%;
  background: #fff8eb;
  color: #5b4635;
  font-family:
    -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei",
    sans-serif;
}
</style>