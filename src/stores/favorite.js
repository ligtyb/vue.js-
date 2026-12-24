import { defineStore } from 'pinia'
import { get, set, STORAGE_KEYS } from '@/utils/storage'

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    ownerId: '',
    ids: []
  }),
  getters: {
    count: (state) => state.ids.length,
    isFavorite: (state) => (itemId) => state.ids.includes(itemId)
  },
  actions: {
    load(userId) {
      this.ownerId = userId || ''
      const map = get(STORAGE_KEYS.favorites, {})
      const list = map && typeof map === 'object' ? map[userId] : null
      this.ids = Array.isArray(list) ? [...list] : []
    },
    persist() {
      const saved = get(STORAGE_KEYS.favorites, {})
      const map =
        saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...saved } : {}
      if (this.ownerId) map[this.ownerId] = [...this.ids]
      set(STORAGE_KEYS.favorites, map)
    },
    /** 返回 true 表示这次操作是“收藏”，false 表示“取消收藏”，null 表示当前用户还没初始化 */
    toggle(itemId) {
      if (!this.ownerId) return null
      const index = this.ids.indexOf(itemId)
      if (index >= 0) {
        this.ids.splice(index, 1)
        this.persist()
        return false
      }
      this.ids.push(itemId)
      this.persist()
      return true
    },
    removeIds(validIds) {
      const valid = new Set(validIds)
      this.ids = this.ids.filter((id) => valid.has(id))
      this.persist()
    },
    clearMemory() {
      this.ownerId = ''
      this.ids = []
    }
  }
})
