<script setup lang="ts">
// 应用入口：Pinia 在 main.ts 注册；此处做启动初始化并处理登录 / 家庭组引导
import { onLaunch } from '@dcloudio/uni-app'
import { useAppStore } from './stores/app'

onLaunch(async () => {
  const s = useAppStore()
  await s.bootstrap()
  s.ensureReady()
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