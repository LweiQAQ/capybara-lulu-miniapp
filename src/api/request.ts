import { API_BASE_URL, REQUEST_TIMEOUT, TOKEN_STORAGE_KEY } from '../config/env'

export type ApiResponse<T> = {
  code: number
  message: string
  data: T
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, any>
  header?: Record<string, string>
  /** 静默模式：失败时不弹 toast */
  silent?: boolean
}

export function getToken(): string {
  try {
    return uni.getStorageSync(TOKEN_STORAGE_KEY) || ''
  } catch (e) {
    return ''
  }
}

export function setToken(token: string) {
  uni.setStorageSync(TOKEN_STORAGE_KEY, token)
}

export function clearToken() {
  try {
    uni.removeStorageSync(TOKEN_STORAGE_KEY)
  } catch (e) {
    // ignore
  }
}

export function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    const token = getToken()
    uni.request({
      url: `${API_BASE_URL}${url}`,
      method: options.method || 'GET',
      data: options.data || {},
      timeout: REQUEST_TIMEOUT,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.header
      },
      success: (res) => {
        const body = res.data as ApiResponse<T>
        if (res.statusCode >= 200 && res.statusCode < 300 && body && body.code === 200) {
          resolve(body.data)
          return
        }
        if (res.statusCode === 401) {
          clearToken()
        }
        if (!options.silent) {
          uni.showToast({ title: (body && body.message) || '请求失败', icon: 'none' })
        }
        reject(new Error((body && body.message) || `HTTP ${res.statusCode}`))
      },
      fail: (error) => {
        if (!options.silent) {
          uni.showToast({ title: '无法连接 Java 服务', icon: 'none' })
        }
        reject(error)
      }
    })
  })
}