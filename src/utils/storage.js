/**
 * localStorage 统一封装：统一命名空间、JSON 序列化、解析容错与配额兜底。
 * 所有持久化数据都走这里，组件里不直接调用 localStorage。
 */
const PREFIX = 'campus-shop:'

export const STORAGE_KEYS = {
  token: 'token',
  user: 'user',
  app: 'app',
  favorites: 'favorites',
  mockDb: 'mock-db'
}

export function get(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function set(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    // 隐私模式或配额已满时降级为内存态，不让页面直接崩掉
    return false
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    // 忽略存储不可用
  }
}
