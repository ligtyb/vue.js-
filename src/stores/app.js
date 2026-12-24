import { defineStore } from 'pinia'
import { get, set, STORAGE_KEYS } from '@/utils/storage'

function readAppPrefs() {
  const saved = get(STORAGE_KEYS.app, {})
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
}

export const useAppStore = defineStore('app', {
  state: () => {
    const saved = readAppPrefs()
    return {
      sidebarCollapsed: Boolean(saved.sidebarCollapsed),
      theme: saved.theme === 'dark' ? 'dark' : 'light',
      cachedViews: []
    }
  },
  getters: {
    isDark: (state) => state.theme === 'dark'
  },
  actions: {
    savePrefs() {
      set(STORAGE_KEYS.app, { sidebarCollapsed: this.sidebarCollapsed, theme: this.theme })
    },
    applyTheme() {
      if (typeof document === 'undefined') return
      document.documentElement.classList.toggle('dark', this.theme === 'dark')
      document.documentElement.style.colorScheme = this.theme === 'dark' ? 'dark' : 'light'
    },
    initFromStorage() {
      this.applyTheme()
    },
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
      this.savePrefs()
    },
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark'
      this.savePrefs()
      this.applyTheme()
    },
    setCachedViews(names) {
      this.cachedViews = Array.isArray(names) ? [...names] : []
    },
    clearCache() {
      this.cachedViews = []
    }
  }
})
