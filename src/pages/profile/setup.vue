<template>
  <view class="page profile">
    <view class="card head">
      <LuluSprite v-bind="sprites.love" :width="130" />
      <view class="title">完善你的资料</view>
      <view class="muted">设置昵称和头像后，家人在订单里更容易认出你</view>
    </view>

    <view class="card">
      <view class="section">头像</view>
      <view class="avatar-row">
        <button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image v-if="displayAvatar" class="avatar-img" :src="displayAvatar" mode="aspectFill" />
          <view v-else class="avatar-holder">
            <LuluSprite v-bind="sprites.happy" :width="110" />
          </view>
        </button>
        <view class="avatar-side">
          <view class="muted">点击头像可用微信头像或从相册选择</view>
          <view class="muted">{{ avatarPath ? '头像已保存' : '头像可选，可稍后再设置' }}</view>
        </view>
      </view>
    </view>

    <view class="card">
      <view class="section">昵称</view>
      <view class="field">
        <input type="nickname" v-model="nickname" maxlength="16" placeholder="点击填写微信昵称" />
      </view>
      <view class="muted">1–16 个字符，会显示在订单与成员列表</view>
    </view>

    <button class="primary submit" :disabled="busy" @tap="finish">完成</button>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '../../stores/app'
import LuluSprite from '../../components/LuluSprite.vue'
import { sprites } from '../../data/sprites'
import { mediaUrl } from '../../config/env'

const s = useAppStore()
const nickname = ref(s.user.nickname || '')
const avatarPath = ref(s.user.avatar || '')
const previewPath = ref('')
const busy = ref(false)

const displayAvatar = computed(() => previewPath.value || mediaUrl(avatarPath.value))

function go() {
  if (s.phase === 'ready') {
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  s.ensureReady()
}

async function onChooseAvatar(e: any) {
  const picked: string = e?.detail?.avatarUrl
  if (!picked) return
  previewPath.value = picked
  busy.value = true
  try {
    avatarPath.value = await s.uploadAvatar(picked)
    previewPath.value = ''
    uni.showToast({ title: '头像已更新', icon: 'none' })
  } catch (err) {
    previewPath.value = ''
  } finally {
    busy.value = false
  }
}

async function finish() {
  const name = nickname.value.trim()
  if (!name) {
    uni.showToast({ title: '请填写昵称', icon: 'none' })
    return
  }
  busy.value = true
  try {
    if (name !== s.user.nickname) {
      await s.setNickname(name)
    }
    go()
  } catch (e) {
    // 请求层已提示
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.profile {
  padding-top: 40rpx;
}

.head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10rpx;
}

.avatar-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-top: 8rpx;
}

.avatar-btn {
  width: 160rpx;
  height: 160rpx;
  min-height: 160rpx;
  padding: 0;
  margin: 0;
  border-radius: 50%;
  overflow: hidden;
  background: #f2e7d5;
  line-height: 1;
}

.avatar-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
}

.avatar-holder {
  width: 160rpx;
  height: 160rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-side {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.submit {
  margin-top: 40rpx;
}
</style>
