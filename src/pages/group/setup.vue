<template>
  <view class="page setup">
    <view class="card">
      <view class="title">家庭组</view>
      <view class="muted">创建家庭组你就是组长，可以管理菜品、审核成员；加入家庭组需要组长审核。</view>
    </view>

    <view class="card">
      <view class="section">创建家庭组</view>
      <view class="field">
        <view class="label">家庭组名称</view>
        <input v-model="groupName" maxlength="16" placeholder="例如：噜噜的小厨房" />
      </view>
      <button class="primary" :disabled="busy" @tap="create">创建并成为组长</button>
    </view>

    <view class="card">
      <view class="section">加入家庭组</view>
      <view class="field">
        <view class="label">6 位邀请码</view>
        <input v-model="code" maxlength="6" placeholder="向组长索要邀请码" />
      </view>
      <button class="soft" :disabled="busy" @tap="join">申请加入</button>
      <view class="muted tip">提交后需等待组长审核通过。</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '../../stores/app'

const s = useAppStore()
const groupName = ref('')
const code = ref('')
const busy = ref(false)

function go() {
  const p = s.phase
  if (p === 'ready') {
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  s.ensureReady()
}

async function create() {
  if (!groupName.value.trim()) {
    uni.showToast({ title: '请填写家庭组名称', icon: 'none' })
    return
  }
  busy.value = true
  try {
    await s.createGroup(groupName.value.trim())
    uni.showToast({ title: '家庭组已创建', icon: 'none' })
    go()
  } catch (e) {
    // 请求层已提示
  } finally {
    busy.value = false
  }
}

async function join() {
  if (code.value.trim().length !== 6) {
    uni.showToast({ title: '请输入 6 位邀请码', icon: 'none' })
    return
  }
  busy.value = true
  try {
    await s.joinGroup(code.value.trim())
    uni.showToast({ title: '已提交申请，等待组长审核', icon: 'none' })
    go()
  } catch (e) {
    // 请求层已提示
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.tip {
  margin-top: 14rpx;
}
</style>