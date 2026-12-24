import { defineStore } from 'pinia'
import { getOrders, createOrder, updateOrderStatus } from '@/api/order'

function createDefaultQuery() {
  return { keyword: '', status: '', page: 1, pageSize: 10 }
}

export const useOrderStore = defineStore('order', {
  state: () => ({
    query: createDefaultQuery(),
    list: [],
    total: 0,
    loading: false,
    _reqSeq: 0
  }),
  getters: {
    isEmpty: (state) => !state.loading && state.list.length === 0
  },
  actions: {
    async fetchList() {
      const seq = ++this._reqSeq
      this.loading = true
      try {
        const data = await getOrders({ ...this.query })
        if (seq !== this._reqSeq) return
        const maxPage = Math.max(1, Math.ceil(data.total / this.query.pageSize))
        if (this.query.page > maxPage) {
          this.query.page = maxPage
          await this.fetchList()
          return
        }
        this.list = data.list
        this.total = data.total
      } catch {
        // 拦截器已提示
      } finally {
        if (seq === this._reqSeq) this.loading = false
      }
    },
    async createOrder(payload) {
      return createOrder(payload)
    },
    async updateStatus(id, action) {
      return updateOrderStatus(id, action)
    },
    resetQuery() {
      this.query = createDefaultQuery()
    }
  }
})
