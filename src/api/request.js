import axios from 'axios'
import { ElMessage } from 'element-plus'
import { mockAdapter } from '@/mock'
import { get, remove, STORAGE_KEYS } from '@/utils/storage'

let unauthorizedHandler = null
let lastUnauthorizedAt = 0

/** 由 main.js 注册：401 时清用户态并跳登录页，避免 api 层直接 import router/store 造成循环依赖 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

function handleUnauthorized(message) {
  const now = Date.now()
  // 多个并发请求同时 401 时只处理一次，避免弹出一串相同的提示
  if (now - lastUnauthorizedAt < 1500) return
  lastUnauthorizedAt = now
  remove(STORAGE_KEYS.token)
  remove(STORAGE_KEYS.user)
  if (typeof unauthorizedHandler === 'function') unauthorizedHandler(message)
}

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
  adapter: mockAdapter
})

request.interceptors.request.use((config) => {
  const token = get(STORAGE_KEYS.token, '')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

request.interceptors.response.use(
  (response) => {
    const body = response.data || {}
    if (body.code === 200) return body.data
    if (body.code === 401) {
      const message = body.message || '登录已过期，请重新登录'
      handleUnauthorized(message)
      return Promise.reject({ code: 401, message })
    }
    const message = body.message || '操作失败'
    ElMessage.error(message)
    return Promise.reject({ code: body.code ?? 5000, message })
  },
  (error) => {
    let message = '网络异常，请稍后重试'
    if (error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '')) {
      message = '请求超时，请稍后重试'
    } else if (error?.response?.status >= 500) {
      message = '服务开小差了，请稍后重试'
    }
    ElMessage.error(message)
    return Promise.reject({ code: error?.response?.status || 0, message })
  }
)

export default request
