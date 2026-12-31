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

/** 文件上传（multipart/form-data），统一按 { code, message, data } 解析。 */
export function upload<T>(url: string, filePath: string, name = 'file'): Promise<T> {
  return new Promise((resolve, reject) => {
    const token = getToken()
    uni.uploadFile({
      url: `${API_BASE_URL}${url}`,
      filePath,
      name,
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success: (res) => {
        let body: ApiResponse<T> | null = null
        try {
          body = JSON.parse(res.data as unknown as string) as ApiResponse<T>
        } catch (e) {
          body = null
        }
        if (res.statusCode >= 200 && res.statusCode < 300 && body && body.code === 200) {
          resolve(body.data)
          return
        }
        if (res.statusCode === 401) {
          clearToken()
        }
        const message = (body && body.message) || '上传失败'
        uni.showToast({ title: message, icon: 'none' })
        reject(new Error(message))
      },
      fail: (error) => {
        uni.showToast({ title: '无法连接服务', icon: 'none' })
        reject(error)
      }
    })
  })
}