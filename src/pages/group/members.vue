<template>
  <view class="page">
    <view class="section">待审核申请</view>
    <view class="stack">
      <view v-for="m in pending" :key="m.userId" class="card">
        <view class="title">{{ m.nickname }}</view>
        <view class="muted">申请加入</view>
        <view class="actions">
          <button class="primary" @tap="approve(m.userId)">通过</button>
          <button class="danger" @tap="reject(m.userId)">拒绝</button>
        </view>
      </view>
      <view v-if="!pending.length" class="empty">暂无待审核申请</view>
    </view>

    <view class="section">组内成员</view>
    <view class="stack">
      <view v-for="m in members" :key="m.userId" class="card between">
        <view>
          <text class="title">{{ m.nickname }}</text>
          <text class="pill">{{ m.role === 'owner' ? '组长' : '成员' }}</text>
        </view>
        <button v-if="m.role !== 'owner'" class="soft" @tap="remove(m.userId)">移出</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAppStore, type Member } from '../../stores/app'

const s = useAppStore()
const members = ref<Member[]>([])
const pending = ref<Member[]>([])

async function load() {
  if (!s.isOwner) return
  try {
    const data = await s.loadMembers()
    members.value = data.members || []
    pending.value = data.pending || []
  } catch (e) {
    // 请求层已提示
  }
}

async function approve(userId: string) {
  try {
    await s.approveMember(userId)
    uni.showToast({ title: '已通过', icon: 'none' })
    await load()
  } catch (e) {
    // 请求层已提示
  }
}

async function reject(userId: string) {
  try {
    await s.rejectMember(userId)
    uni.showToast({ title: '已拒绝', icon: 'none' })
    await load()
  } catch (e) {
    // 请求层已提示
  }
}

async function remove(userId: string) {
  const confirmed = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '移出成员',
      content: '确定将该成员移出家庭组吗？',
      confirmColor: '#e64340',
      success: (res) => resolve(!!res.confirm),
      fail: () => resolve(false)
    })
  })
  if (!confirmed) return
  try {
    await s.removeMember(userId)
    uni.showToast({ title: '已移出', icon: 'none' })
    await load()
  } catch (e) {
    // 请求层已提示
  }
}

onShow(() => {
  if (!s.ensureReady()) return
  load()
})
</script>

<style scoped>
.pill {
  margin-left: 12rpx;
}
</style>