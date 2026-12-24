import { ElMessage } from 'element-plus'
import { get, set, STORAGE_KEYS } from '@/utils/storage'
import { buildSeedDb, SEED_VERSION } from './seed'

let db = null
let quotaWarned = false

function readStoredDb() {
  const stored = get(STORAGE_KEYS.mockDb, null)
  if (!stored || stored.seedVersion !== SEED_VERSION) return null
  const required = ['categories', 'users', 'items', 'orders', 'messages']
  if (!required.every((key) => Array.isArray(stored[key]))) return null
  return stored
}

export function getDb() {
  if (!db) {
    const stored = readStoredDb()
    if (stored) {
      db = stored
    } else {
      db = buildSeedDb()
      saveDb()
    }
  }
  return db
}

export function saveDb() {
  if (!db) return false
  const ok = set(STORAGE_KEYS.mockDb, db)
  if (!ok && !quotaWarned) {
    quotaWarned = true
    ElMessage.warning('本地存储空间不足，本次修改仅在当前页面有效')
  }
  return ok
}

export function resetDb() {
  db = buildSeedDb()
  quotaWarned = false
  saveDb()
  return db
}

/** 接口返回用户前统一脱敏：密码永远不出 Mock 层 */
export function toSafeUser(user) {
  if (!user) return null
  const safe = { ...user }
  delete safe.password
  return safe
}
