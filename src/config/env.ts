/**
 * Java 后端环境配置
 *
 * 本地联调把 baseURL 指向 Java 服务地址：
 * - 微信开发者工具：需勾选「不校验合法域名」
 * - Android 模拟器访问宿主机：10.0.2.2
 * - 真机：填写电脑局域网 IP（如 http://192.168.1.10:8080/api）
 */
export const API_BASE_URL = 'http://localhost:8080/api'
export const REQUEST_TIMEOUT = 15000
export const TOKEN_STORAGE_KEY = 'lulu_token'

/** 订单通知（订阅消息）模板 ID；留空则不展示「开启订单提醒」入口。 */
export const ORDER_TEMPLATE_ID = ''

/** 开发模式：展示本地联调登录入口（生产环境请置为 false）。 */
export const DEV_MODE = true