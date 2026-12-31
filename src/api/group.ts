import { request } from './request'
import type { Group, Member } from '../types'

export type GroupMembers = {
  members: Member[]
  pending: Member[]
}

export const groupApi = {
  /** 创建家庭组，创建者成为组长 */
  create: (name: string) => request<Group>('/groups', { method: 'POST', data: { name } }),
  current: () => request<Group | null>('/groups/current', { silent: true }),
  rename: (name: string) => request<Group>('/groups/current', { method: 'PUT', data: { name } }),
  /** 解散组 */
  dissolve: () => request<void>('/groups/current', { method: 'DELETE' }),
  /** 凭邀请码申请加入 */
  join: (code: string) => request<Group>('/groups/join', { method: 'POST', data: { code } }),
  /** 撤销加入申请 */
  cancelJoin: () => request<void>('/groups/join', { method: 'DELETE' }),
  /** 成员 + 待审核列表（组长） */
  members: () => request<GroupMembers>('/groups/members'),
  approve: (userId: string) => request<void>(`/groups/members/${userId}/approve`, { method: 'PUT' }),
  reject: (userId: string) => request<void>(`/groups/members/${userId}/reject`, { method: 'PUT' }),
  remove: (userId: string) => request<void>(`/groups/members/${userId}`, { method: 'DELETE' })
}