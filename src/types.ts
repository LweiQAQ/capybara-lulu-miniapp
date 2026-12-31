import { sprites } from './data/sprites'

export const categories = ['潮汕菜', '家常菜', '汤', '主食', '小吃', '饮品']

export type Dish = {
  id: string
  name: string
  category: string
  minutes: number
  note: string
  image: string
  enable: boolean
  icon: keyof typeof sprites
}

export type Status = 'wait' | 'confirm' | 'finish'

export type OrderItem = {
  dishId: string
  name: string
  minutes: number
  quantity: number
}

export type Order = {
  id: string
  nickname: string
  createdAt: number
  status: Status
  message: string
  items: OrderItem[]
}

/** 家庭组。 */
export type Group = {
  id: string
  name: string
  inviteCode: string
  ownerId: string
  memberCount: number
}

/** 组内成员 / 待审核申请人。 */
export type Member = {
  userId: string
  nickname: string
  avatar: string
  role: 'owner' | 'member'
  status: 'pending' | 'approved'
}

/**
 * 当前用户：登录身份 + 所属组。
 * group 为已通过审核的组；pendingGroup 为审核中的申请。
 */
export type CurrentUser = {
  id: string
  nickname: string
  avatar: string
  groupRole: 'owner' | 'member' | null
  group: Group | null
  pendingGroup: Group | null
}