<template>
  <view class="page pending">
    <view class="card">
      <view class="center"><LuluSprite v-bind="sprites.sleep" :width="180" /></view>
      <view class="title center-text">等待组长审核</view>
      <view class="muted center-text">你正在申请加入「{{ pendingName }}」</view>
    </view>
    <button class="soft" @tap="refresh">刷新审核状态</button>
    <button class="danger" @tap="cancel">撤销申请</button>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '../../stores/app'
import LuluSprite from '../../components/LuluSprite.vue'
import { sprites } from '../../data/sprites'

const s = useAppStore()
const pendingName = computed(() => s.user.pendingGroup?.name || '家庭组')

async function refresh() {
  await s.refreshUser()
  if (s.phase === 'ready') {
    uni.showToast({ title: '审核已通过', icon: 'none' })
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  uni.showToast({ title: '还在审核中', icon: 'none' })
}

async function cancel() {
  const confirmed = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '撤销申请',
      content: '确定撤销加入申请吗？',
      success: (res) => resolve(!!res.confirm),
      fail: () => resolve(false)
    })
  })
  if (!confirmed) return
  try {
    await s.cancelJoin()
    s.ensureReady()
  } catch (e) {
    // 请求层已提示
  }
}
</script>

<style scoped>
.pending {
  padding-top: 80rpx;
}

.center-text {
  text-align: center;
}

.pending button {
  margin-top: 20rpx;
}
</style>