import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dishApi } from '../api/dish'
import { orderApi } from '../api/order'
import { authApi, userApi } from '../api/user'
import { groupApi } from '../api/group'
import { clearToken, setToken } from '../api/request'
import { categories } from '../types'
import type { CurrentUser, Dish, Group, Member, Order, Status } from '../types'

// 兼容页面原有导入方式：import { useAppStore, categories, type Dish } from '.../stores/app'
export { categories }
export type { CurrentUser, Dish, Group, Member, Order, Status }

const EMPTY_USER: CurrentUser = { id: '', nickname: '', groupRole: null, group: null, pendingGroup: null }

const PHASE_ROUTES: Record<string, string> = {
  login: '/pages/login/login',
  setup: '/pages/group/setup',
  pending: '/pages/group/pending'
}

export const useAppStore = defineStore('lulu', () => {
  const dishes = ref<Dish[]>([])
  const orders = ref<Order[]>([])
  const user = ref<CurrentUser>({ ...EMPTY_USER })
  const cart = ref<Record<string, number>>({})
  const loading = ref(false)

  const count = computed(() => Object.values(cart.value).reduce((a, b) => a + b, 0))
  const isLoggedIn = computed(() => !!user.value.id && user.value.id !== 'guest')
  const isOwner = computed(() => user.value.groupRole === 'owner')
  const group = computed(() => user.value.group)
  const hasGroup = computed(() => !!user.value.group)

  /** 引导阶段：login 未登录 / setup 未加入组 / pending 审核中 / ready 可用。 */
  const phase = computed<'login' | 'setup' | 'pending' | 'ready'>(() => {
    if (!isLoggedIn.value) return 'login'
    if (hasGroup.value) return 'ready'
    if (user.value.pendingGroup) return 'pending'
    return 'setup'
  })

  const selected = computed(() =>
    dishes.value
      .filter((d) => (cart.value[d.id] || 0) > 0)
      .map((d) => ({ ...d, quantity: cart.value[d.id] }))
  )

  /** 未进入家庭组时跳转到对应引导页，返回 false。 */
  function ensureReady(): boolean {
    const current = phase.value
    if (current === 'ready') return true
    uni.reLaunch({ url: PHASE_ROUTES[current] })
    return false
  }

  async function bootstrap() {
    loading.value = true
    try {
      await refreshUser()
    } catch (e) {
      // 请求层已提示
    }
    if (phase.value === 'ready') {
      try {
        await loadDishes()
      } catch (e) {
        // 请求层已提示
      }
      try {
        await loadOrders()
      } catch (e) {
        // 请求层已提示
      }
    }
    loading.value = false
  }

  async function refreshUser() {
    try {
      user.value = await userApi.me()
    } catch (e) {
      user.value = { ...EMPTY_USER }
    }
    return user.value
  }

  async function loadDishes() {
    dishes.value = await dishApi.list()
  }

  async function loadOrders(status?: Status) {
    orders.value = await orderApi.list(status)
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

  function applyLogin(result: { token: string; user: CurrentUser }) {
    setToken(result.token)
    user.value = result.user
  }

  /** 正式登录：wx.login -> /auth/wechat */
  async function loginWithWechat(nickname?: string) {
    const code = await new Promise<string>((resolve, reject) => {
      uni.login({
        success: (res) => {
          if (res.code) resolve(res.code)
          else reject(new Error('未获取到 code'))
        },
        fail: reject
      })
    })
    applyLogin(await authApi.wechatLogin(code, nickname))
    return user.value
  }

  /** 本地联调登录（开发模式） */
  async function devLogin(role: 'admin' | 'user', nickname?: string) {
    applyLogin(await authApi.devLogin(role, nickname))
    return user.value
  }

  async function createGroup(name: string) {
    await groupApi.create(name)
    await refreshUser()
  }

  async function joinGroup(code: string) {
    await groupApi.join(code)
    await refreshUser()
  }

  async function cancelJoin() {
    await groupApi.cancelJoin()
    await refreshUser()
  }

  async function renameGroup(name: string) {
    await groupApi.rename(name)
    await refreshUser()
  }

  async function dissolveGroup() {
    await groupApi.dissolve()
    await refreshUser()
  }

  function loadMembers() {
    return groupApi.members()
  }

  async function approveMember(userId: string) {
    await groupApi.approve(userId)
    await loadOrders()
  }

  async function rejectMember(userId: string) {
    await groupApi.reject(userId)
  }

  async function removeMember(userId: string) {
    await groupApi.remove(userId)
  }

  function logout() {
    clearToken()
    user.value = { ...EMPTY_USER }
    orders.value = []
    dishes.value = []
    cart.value = {}
  }

  return {
    dishes,
    orders,
    user,
    cart,
    loading,
    count,
    isLoggedIn,
    isOwner,
    group,
    hasGroup,
    phase,
    selected,
    ensureReady,
    bootstrap,
    refreshUser,
    loadDishes,
    loadOrders,
    add,
    minus,
    clearCart,
    submit,
    transition,
    upsert,
    removeDish,
    loginWithWechat,
    devLogin,
    createGroup,
    joinGroup,
    cancelJoin,
    renameGroup,
    dissolveGroup,
    loadMembers,
    approveMember,
    rejectMember,
    removeMember,
    logout
  }
})