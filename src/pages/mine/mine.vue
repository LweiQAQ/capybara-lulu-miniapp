<template><view class="page"><view class="card row"><LuluSprite v-bind="sprites.love" :width="100"/><view><view class="title">{{s.user.nickname}}</view><view class="muted">{{s.role==='admin'?'管理员':'普通用户'}}</view></view></view><view class="section">我的功能</view><view class="stack"><view v-if="s.role==='admin'" class="card" @tap="go('/pages/dish/manage')">🍳 菜品管理　›</view><view v-if="s.role==='admin'" class="card" @tap="go('/pages/stats/stats')">📊 统计面板　›</view><view class="card" @tap="go('/pages/order/history')">🕘 订单历史　›</view></view><view class="section">身份切换（联调）</view><view class="card"><view class="muted">调用后端 /auth/dev-login 换取对应角色令牌，仅供本地联调；正式环境请使用微信登录。</view><view class="actions"><button :class="s.role==='user'?'primary':'soft'" @tap="switchRole('user')">噜噜</button><button :class="s.role==='admin'?'primary':'soft'" @tap="switchRole('admin')">管理员</button></view></view></view></template>
<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useAppStore } from '../../stores/app'
import LuluSprite from '../../components/LuluSprite.vue'
import { sprites } from '../../data/sprites'

const s = useAppStore()
function go(url: string) {
  uni.navigateTo({ url })
}
async function switchRole(role: 'user' | 'admin') {
  try {
    await s.setRole(role)
    uni.showToast({ title: role === 'admin' ? '已切换为管理员' : '已切换为噜噜', icon: 'none' })
  } catch (e) {
    // 请求层已提示
  }
}
onShow(() => {
  s.refreshUser()
})
</script>