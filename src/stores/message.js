import { defineStore } from 'pinia'
import { getMessages, addMessage as addMessageApi } from '@/api/item'

export const useMessageStore = defineStore('message', {
  state: () => ({
    list: [],
    loading: false,
    submitting: false
  }),
  getters: {
    count: (state) => state.list.length
  },
  actions: {
    async fetchMessages(itemId) {
      this.loading = true
      try {
        this.list = await getMessages(itemId)
      } catch {
        this.list = []
      } finally {
        this.loading = false
      }
    },
    async addMessage(itemId, content) {
      this.submitting = true
      try {
        const data = await addMessageApi(itemId, content)
        await this.fetchMessages(itemId)
        return data
      } finally {
        this.submitting = false
      }
    },
    clear() {
      this.list = []
      this.loading = false
      this.submitting = false
    }
  }
})
