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

export type CurrentUser = {
  id: string
  nickname: string
  role: 'admin' | 'user'
}