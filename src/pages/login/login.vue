<template>
  <view class="page login">
    <view class="card">
      <view class="center"><LuluSprite v-bind="sprites.love" :width="150" /></view>
      <view class="title center-text">欢迎来到水豚噜噜点菜</view>
      <view class="muted center-text">先登录，再创建或加入家庭组</view>

      <view class="field">
        <view class="label">你的昵称</view>
        <input v-model="nickname" maxlength="16" placeholder="给自己起个名字" />
      </view>

      <button class="primary" :disabled="busy" @tap="wechat">微信一键登录</button>

      <view v-if="DEV_MODE" class="dev">
        <view class="muted">本地联调（开发模式）</view>
        <view class="actions">
          <button class="soft" :disabled="busy" @tap="dev('user')">以成员身份联调</button>
          <button class="soft" :disabled="busy" @tap="dev('admin')">以组长身份联调</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '../../stores/app'
import LuluSprite from '../../components/LuluSprite.vue'
import { sprites } from '../../data/sprites'
import { DEV_MODE } from '../../config/env'

const s = useAppStore()
const nickname = ref('')
const busy = ref(false)

function go() {
  if (s.phase === 'ready') {
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  s.ensureReady()
}

async function wechat() {
  const name = nickname.value.trim()
  if (!name) {
    uni.showToast({ title: '请先填写昵称', icon: 'none' })
    return
  }
  busy.value = true
  try {
    await s.loginWithWechat(name)
    await s.refreshUser()
    go()
  } catch (e) {
    // 请求层已提示
  } finally {
    busy.value = false
  }
}

async function dev(role: 'admin' | 'user') {
  busy.value = true
  try {
    await s.devLogin(role, nickname.value.trim() || undefined)
    await s.refreshUser()
    go()
  } catch (e) {
    // 请求层已提示
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.login {
  padding-top: 80rpx;
}

.center-text {
  text-align: center;
}

.dev {
  margin-top: 40rpx;
  padding-top: 24rpx;
  border-top: 1rpx dashed #f0e3cd;
}

.dev .muted {
  text-align: center;
  margin-bottom: 12rpx;
}
</style>