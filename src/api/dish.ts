import { request } from './request'
import type { Dish } from '../types'

export const dishApi = {
  list: (enable?: boolean) =>
    request<Dish[]>(`/dishes${enable === undefined ? '' : `?enable=${enable}`}`),
  create: (data: Partial<Dish>) => request<Dish>('/dishes', { method: 'POST', data }),
  update: (id: string, data: Partial<Dish>) =>
    request<Dish>(`/dishes/${id}`, { method: 'PUT', data }),
  updateEnable: (id: string, enable: boolean) =>
    request<void>(`/dishes/${id}/enable`, { method: 'PUT', data: { enable } }),
  remove: (id: string) => request<void>(`/dishes/${id}`, { method: 'DELETE' })
}