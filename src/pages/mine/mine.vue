<template>
  <view class="page">
    <view class="card row">
      <image v-if="avatarUrl" class="avatar" :src="avatarUrl" mode="aspectFill" />
      <LuluSprite v-else v-bind="sprites.love" :width="100" />
      <view>
        <view class="title">{{ s.user.nickname || '未设置昵称' }}</view>
        <view class="muted">{{ s.isOwner ? '组长' : '成员' }} · {{ s.group?.name }}</view>
      </view>
    </view>

    <view class="section">家庭组</view>
    <view class="card">
      <view class="between"><text class="muted">组名</text><text>{{ s.group?.name }}</text></view>
      <view class="between"><text class="muted">成员</text><text>{{ s.group?.memberCount }} 人</text></view>
      <view class="between"><text class="muted">邀请码</text><text class="code">{{ s.group?.inviteCode }}</text></view>
      <view class="actions">
        <button class="soft" @tap="copyCode">复制邀请码</button>
        <button v-if="s.isOwner" class="primary" @tap="go('/pages/group/members')">成员管理</button>
      </view>
    </view>

    <view class="section">我的功能</view>
    <view class="stack">
      <view v-if="s.isOwner" class="card entry" @tap="go('/pages/dish/manage')">🍳 菜品管理　›</view>
      <view v-if="s.isOwner" class="card entry" @tap="go('/pages/stats/stats')">📊 统计面板　›</view>
      <view class="card entry" @tap="go('/pages/order/history')">🕘 订单历史　›</view>
      <view class="card entry" @tap="go('/pages/profile/setup')">🙋 编辑资料　›</view>
    </view>

    <template v-if="s.isOwner && ORDER_TEMPLATE_ID">
      <view class="section">订单提醒</view>
      <button class="primary" @tap="subscribe">开启订单提醒</button>
      <view class="muted tip">开启后，家人下单会通过微信通知你（每次开启可接收一条）。</view>
    </template>

    <view class="section">账号</view>
    <view class="stack">
      <button v-if="s.isOwner" class="danger" @tap="dissolve">解散家庭组</button>
      <button class="soft" @tap="logout">退出登录</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useAppStore } from '../../stores/app'
import LuluSprite from '../../components/LuluSprite.vue'
import { sprites } from '../../data/sprites'
import { ORDER_TEMPLATE_ID, mediaUrl } from '../../config/env'

const s = useAppStore()

const avatarUrl = computed(() => mediaUrl(s.user.avatar))

function go(url: string) {
  uni.navigateTo({ url })
}

function copyCode() {
  const code = s.group?.inviteCode
  if (!code) return
  uni.setClipboardData({
    data: code,
    success: () => uni.showToast({ title: '邀请码已复制', icon: 'none' })
  })
}

function subscribe() {
  uni.requestSubscribeMessage({
    tmplIds: [ORDER_TEMPLATE_ID],
    success: (res) => {
      const accepted = (res as any)[ORDER_TEMPLATE_ID] === 'accept'
      uni.showToast({ title: accepted ? '已开启订单提醒' : '未开启', icon: 'none' })
    },
    fail: () => uni.showToast({ title: '开启失败', icon: 'none' })
  })
}

async function dissolve() {
  const confirmed = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '解散家庭组',
      content: '解散后所有成员将退出该组，确定继续吗？',
      confirmText: '解散',
      confirmColor: '#e64340',
      success: (res) => resolve(!!res.confirm),
      fail: () => resolve(false)
    })
  })
  if (!confirmed) return
  try {
    await s.dissolveGroup()
    uni.showToast({ title: '家庭组已解散', icon: 'none' })
    s.ensureReady()
  } catch (e) {
    // 请求层已提示
  }
}

function logout() {
  s.logout()
  s.ensureReady()
}

onShow(() => {
  s.refreshUser()
})
</script>

<style scoped>
.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
}

.entry {
  display: flex;
  align-items: center;
}

.code {
  font-weight: 800;
  letter-spacing: 4rpx;
  color: #e68b19;
}

.tip {
  margin-top: 12rpx;
}
</style>