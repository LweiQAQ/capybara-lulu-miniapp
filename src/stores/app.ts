import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dishApi } from '../api/dish'
import { orderApi } from '../api/order'
import { authApi, userApi } from '../api/user'
import { clearToken, setToken } from '../api/request'
import { categories } from '../types'
import type { CurrentUser, Dish, Order, Status } from '../types'

// 兼容页面原有导入方式：import { useAppStore, categories, type Dish } from '.../stores/app'
export { categories }
export type { CurrentUser, Dish, Order, Status }

const GUEST: CurrentUser = { id: 'guest', nickname: '噜噜', role: 'user' }

export const useAppStore = defineStore('lulu', () => {
  const dishes = ref<Dish[]>([])
  const orders = ref<Order[]>([])
  const user = ref<CurrentUser>({ ...GUEST })
  const cart = ref<Record<string, number>>({})
  const loading = ref(false)

  const count = computed(() => Object.values(cart.value).reduce((a, b) => a + b, 0))
  const role = computed(() => user.value.role)
  const selected = computed(() =>
    dishes.value
      .filter((d) => (cart.value[d.id] || 0) > 0)
      .map((d) => ({ ...d, quantity: cart.value[d.id] }))
  )

  /** 首次进入：拉取菜品与当前用户 */
  async function bootstrap() {
    loading.value = true
    try {
      await loadDishes()
    } catch (e) {
      // 请求层已提示
    }
    try {
      await refreshUser()
    } catch (e) {
      // 未登录按游客
    }
    loading.value = false
  }

  async function loadDishes() {
    dishes.value = await dishApi.list()
  }

  async function loadOrders(status?: Status) {
    orders.value = await orderApi.list(status)
  }

  async function refreshUser() {
    try {
      user.value = await userApi.me()
    } catch (e) {
      user.value = { ...GUEST }
    }
    return user.value
  }

  function add(id: string) {
    const dish = dishes.value.find((d) => d.id === id)
    if (!dish || !dish.enable) return
    cart.value[id] = (cart.value[id] || 0) + 1
  }

  function minus(id: string) {
    const current = cart.value[id] || 0
    if (current <= 1) {
      const next = { ...cart.value }
      delete next[id]
      cart.value = next
    } else {
      cart.value[id] = current - 1
    }
  }

  function clearCart() {
    cart.value = {}
  }

  async function submit(message: string) {
    const items = selected.value.map((d) => ({ dishId: d.id, quantity: d.quantity }))
    if (!items.length) return
    await orderApi.create({ items, message })
    cart.value = {}
    await loadOrders()
    uni.showToast({ title: '提交成功，等待确认', icon: 'none' })
  }

  async function transition(id: string, status: Status) {
    if (status === 'confirm') {
      await orderApi.confirm(id)
    } else if (status === 'finish') {
      await orderApi.finish(id)
    }
    await loadOrders()
  }

  /** 新增或编辑菜品（id 为空则新增） */
  async function upsert(dish: Partial<Dish>) {
    if (dish.id) {
      await dishApi.update(dish.id, dish)
    } else {
      await dishApi.create(dish)
    }
    await loadDishes()
  }

  /** 删除菜品 */
  async function removeDish(id: string) {
    await dishApi.remove(id)
    await loadDishes()
  }

  /** 本地联调：切换身份（走 /auth/dev-login） */
  async function setRole(value: 'admin' | 'user') {
    const result = await authApi.devLogin(value)
    setToken(result.token)
    user.value = result.user
    await loadOrders()
    return result.user
  }

  /** 正式登录：wx.login -> /auth/wechat */
  async function loginWithWechat(nickname?: string) {
    const code = await new Promise<string>((resolve, reject) => {
      uni.login({
        success: (res) => (res.code ? resolve(res.code) : reject(new Error('未获取到 code'))),
        fail: reject
      })
    })
    const result = await authApi.wechatLogin(code, nickname)
    setToken(result.token)
    user.value = result.user
    await loadOrders()
    return result.user
  }

  function logout() {
    clearToken()
    user.value = { ...GUEST }
    orders.value = []
  }

  return {
    dishes,
    orders,
    user,
    cart,
    loading,
    count,
    role,
    selected,
    bootstrap,
    loadDishes,
    loadOrders,
    refreshUser,
    add,
    minus,
    clearCart,
    submit,
    transition,
    upsert,
    removeDish,
    setRole,
    loginWithWechat,
    logout
  }
})