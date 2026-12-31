import { request } from './request'
import type { Order, Status } from '../types'

export type CreateOrderPayload = {
  items: Array<{ dishId: string; quantity: number }>
  message?: string
}

export const orderApi = {
  create: (data: CreateOrderPayload) =>
    request<{ id: string; status: Status }>('/orders', { method: 'POST', data }),
  list: (status?: Status) => request<Order[]>(`/orders${status ? `?status=${status}` : ''}`),
  detail: (id: string) => request<Order>(`/orders/${id}`),
  confirm: (id: string) => request<void>(`/orders/${id}/confirm`, { method: 'PUT' }),
  finish: (id: string) => request<void>(`/orders/${id}/finish`, { method: 'PUT' }),
  history: (month?: string) =>
    request<Order[]>(`/orders/history${month ? `?month=${month}` : ''}`)
}