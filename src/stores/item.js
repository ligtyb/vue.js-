import { defineStore } from 'pinia'
import {
  getItems,
  getItemDetail,
  createItem,
  updateItem,
  deleteItem,
  updateShelf,
  batchItems,
  getCategories
} from '@/api/item'

function createDefaultQuery() {
  return {
    keyword: '',
    categoryId: '',
    status: '',
    condition: '',
    sortBy: 'publishTime',
    order: 'desc',
    onlyMine: false,
    page: 1,
    pageSize: 10
  }
}

export const useItemStore = defineStore('item', {
  state: () => ({
    query: createDefaultQuery(),
    list: [],
    total: 0,
    categories: [],
    detail: null,
    loading: false,
    _reqSeq: 0
  }),
  getters: {
    hasActiveFilter: (state) =>
      Boolean(
        String(state.query.keyword ?? '').trim() ||
          state.query.categoryId ||
          state.query.status ||
          state.query.condition ||
          state.query.onlyMine
      ),
    tableEmpty: (state) => !state.loading && state.list.length === 0
  },
  actions: {
    async fetchList() {
      const seq = ++this._reqSeq
      this.loading = true
      try {
        const data = await getItems({ ...this.query })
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
        // 错误提示由请求拦截器统一处理，这里保持旧列表并结束 loading
      } finally {
        if (seq === this._reqSeq) this.loading = false
      }
    },
    async fetchDetail(id, countView = false) {
      this.detail = null
      const data = await getItemDetail(id, countView)
      this.detail = data
      return data
    },
    async createItem(payload) {
      return createItem(payload)
    },
    async updateItem(id, payload) {
      return updateItem(id, payload)
    },
    async removeItem(id) {
      return deleteItem(id)
    },
    async updateShelf(id, action) {
      return updateShelf(id, action)
    },
    async batchAction(ids, action) {
      return batchItems(ids, action)
    },
    async fetchCategories() {
      this.categories = await getCategories()
      return this.categories
    },
    resetQuery() {
      this.query = createDefaultQuery()
    }
  }
})
