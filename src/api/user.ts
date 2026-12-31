import { request, upload } from './request'
import type { CurrentUser } from '../types'

export type LoginResult = {
  token: string
  user: CurrentUser
}

export type AvatarResult = {
  url: string
}

export const userApi = {
  // 后端根据令牌返回当前用户、所属组与组内角色；未登录时返回游客
  me: () => request<CurrentUser>('/users/me', { silent: true }),
  /** 微信登录后设置昵称 */
  updateNickname: (nickname: string) =>
    request<CurrentUser>('/users/me/nickname', { method: 'PUT', data: { nickname } }),
  /** 上传头像，返回相对路径（如 /files/avatar/xxx.png） */
  uploadAvatar: (filePath: string) => upload<AvatarResult>('/users/me/avatar', filePath)
}

export const authApi = {
  /** 本地联调：直接指定角色换取令牌（生产环境请改用 wechatLogin） */
  devLogin: (role: 'admin' | 'user', nickname?: string) =>
    request<LoginResult>('/auth/dev-login', { method: 'POST', data: { role, nickname } }),
  /** 正式登录：wx.login 的 code 换 openid（昵称登录后再设置） */
  wechatLogin: (code: string) =>
    request<LoginResult>('/auth/wechat', { method: 'POST', data: { code } })
}