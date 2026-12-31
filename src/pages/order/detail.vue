<template><view class="page"><view v-if="o" class="stack"><view class="title">订单详情</view><OrderCard v-if="false" :order="o"/><view class="card"><view class="pill">{{labels[o.status]}}</view><view class="field">订单号：{{o.id}}</view><view>下单人：{{o.nickname}}</view><view class="muted">{{new Date(o.createdAt).toLocaleString()}}</view></view><view class="card"><view class="section">菜品明细</view><view v-for="i in o.items" :key="i.dishId" class="between"><text>{{i.name}} × {{i.quantity}}</text><text class="muted">{{i.minutes}}分钟</text></view><view class="divider"/><view class="section">留言</view><view>{{o.message||'暂无留言'}}</view></view><view class="actions"><button v-if="s.role==='admin'&&o.status==='wait'" class="primary" @tap="change('confirm')">确认订单</button><button v-if="s.role==='admin'&&o.status==='confirm'" class="green" @tap="change('finish')">标记完成</button><button class="soft" @tap="history">查看历史</button></view></view><view v-else class="empty">订单不存在</view></view></template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useAppStore, type Order, type Status } from '../../stores/app'
import { orderApi } from '../../api/order'
import OrderCard from '../../components/OrderCard.vue'

const s = useAppStore()
const id = ref('')
const remote = ref<Order | null>(null)
const labels = { wait: '待确认', confirm: '已确认', finish: '已完成' }
const o = computed(() => remote.value || s.orders.find((x) => x.id === id.value) || null)

async function load() {
  if (!id.value) return
  try {
    remote.value = await orderApi.detail(id.value)
  } catch (e) {
    remote.value = null
  }
}
async function change(status: Status) {
  try {
    await s.transition(id.value, status)
    await load()
  } catch (e) {
    // 请求层已提示
  }
}
function history() {
  uni.navigateTo({ url: '/pages/order/history' })
}
onLoad((q) => {
  id.value = String(q?.id || '')
  s.loadOrders().catch(() => {})
  load()
})
onShow(() => {
  load()
})
</script>