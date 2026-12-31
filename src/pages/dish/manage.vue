<template>
  <view class="page">
    <view v-if="s.role === 'admin'">
      <view class="between">
        <view class="title">菜品管理</view>
        <button class="primary" @tap="edit()">新增菜品</button>
      </view>
      <view class="stack list">
        <view v-for="d in s.dishes" :key="d.id" class="card">
          <view class="row">
            <DishArt :dish="d" :width="100" />
            <view class="info">
              <view class="name">{{ d.name }}</view>
              <view class="muted">{{ d.category }} · {{ d.enable ? '已上架' : '已下架' }}</view>
            </view>
          </view>
          <view class="actions">
            <button v-if="d.enable" class="soft" @tap="edit(d.id)">编辑</button>
            <button v-else class="danger" @tap="remove(d)">删除菜品</button>
            <button class="primary" @tap="toggle(d)">{{ d.enable ? '下架' : '上架' }}</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useAppStore, type Dish } from '../../stores/app'
import DishArt from '../../components/DishArt.vue'

const s = useAppStore()

onShow(() => {
  if (s.role !== 'admin') {
    uni.showToast({ title: '无权限', icon: 'none' })
    uni.switchTab({ url: '/pages/index/index' })
    return
  }
  s.loadDishes().catch(() => {})
})

function edit(id?: string) {
  uni.navigateTo({ url: '/pages/dish/edit' + (id ? '?id=' + id : '') })
}

async function toggle(d: Dish) {
  try {
    await s.upsert({ id: d.id, enable: !d.enable })
  } catch (e) {
    // 请求层已提示
  }
}

async function remove(d: Dish) {
  const confirmed = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '删除菜品',
      content: `确定删除「${d.name}」吗？删除后不可恢复。`,
      confirmText: '删除',
      confirmColor: '#e64340',
      success: (res) => resolve(!!res.confirm),
      fail: () => resolve(false)
    })
  })
  if (!confirmed) return
  try {
    await s.removeDish(d.id)
    uni.showToast({ title: '已删除', icon: 'none' })
  } catch (e) {
    // 请求层已提示
  }
}
</script>

<style scoped>
.list {
  margin-top: 24rpx;
}

.actions {
  margin-top: 16rpx;
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 30rpx;
  font-weight: 800;
}
</style>
