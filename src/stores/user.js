import { defineStore } from 'pinia'
import { login as loginApi, getProfile } from '@/api/auth'
import { get, set, remove, STORAGE_KEYS } from '@/utils/storage'
import { resetDynamicRoutes } from '@/router/reset'
import { useAppStore } from './app'
import { useItemStore } from './item'
import { useOrderStore } from './order'
import { useFavoriteStore } from './favorite'
import { useMessageStore } from './message'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: get(STORAGE_KEYS.token, ''),
    profile: get(STORAGE_KEYS.user, null),
    routesLoaded: false,
    _routeNames: []
  }),
  getters: {
    isLogin: (state) => Boolean(state.token),
    isAdmin: (state) => state.profile?.role === 'admin',
    currentUserId: (state) => state.profile?.id || '',
    nickname: (state) => state.profile?.nickname || '同学',
    roles: (state) => (state.profile?.role ? [state.profile.role] : [])
  },
  actions: {
    async login(payload) {
      const data = await loginApi(payload)
      this.token = data.token
      this.profile = data.user
      this.routesLoaded = false
      this._routeNames = []
      set(STORAGE_KEYS.token, this.token)
      set(STORAGE_KEYS.user, this.profile)
      useFavoriteStore().load(this.profile.id)
      return data
    },
    /** 刷新后恢复登录态；profile 缺失时用 token 重新拉一次，失败则由调用方处理 */
    async restore() {
      if (!this.token) return false
      if (this.profile) {
        useFavoriteStore().load(this.profile.id)
        return true
      }
      try {
        const user = await getProfile()
        this.profile = user
        set(STORAGE_KEYS.user, user)
        useFavoriteStore().load(user.id)
        return true
      } catch {
        return false
      }
    },
    async logout() {
      resetDynamicRoutes()
      this.routesLoaded = false
      this._routeNames = []
      useAppStore().clearCache()
      useItemStore().$reset()
      useOrderStore().$reset()
      useMessageStore().clear()
      useFavoriteStore().clearMemory()
      this.token = ''
      this.profile = null
      remove(STORAGE_KEYS.token)
      remove(STORAGE_KEYS.user)
    }
  }
})
