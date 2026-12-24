import { computed, onActivated, onDeactivated, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useItemStore } from '@/stores/item'
import { useUserStore } from '@/stores/user'
import {
  canSelectItem,
  deleteDisabledReason,
  editDisabledReason,
  shelfDisabledReason
} from '@/utils/permission'

/** 商品列表页的分页、筛选、批量操作与缓存刷新逻辑，抽出来控制 SFC 行数 */
export function useItemListPage() {
  const route = useRoute()
  const router = useRouter()
  const itemStore = useItemStore()
  const userStore = useUserStore()

  const dialogVisible = ref(false)
  const tableRef = ref()
  const selectedIds = ref([])
  const batchResult = ref({ success: 0, skipped: [] })
  const batchResultVisible = ref(false)
  let savedScrollTop = 0
  let firstActivation = true

  const categoryMap = computed(() =>
    Object.fromEntries(itemStore.categories.map((category) => [category.id, category.name]))
  )

  const sortValue = computed({
    get: () => `${itemStore.query.sortBy}-${itemStore.query.order}`,
    set: (value) => {
      const [sortBy, order] = String(value).split('-')
      itemStore.query.sortBy = sortBy
      itemStore.query.order = order
      itemStore.query.page = 1
      itemStore.fetchList()
    }
  })

  function categoryName(id) {
    return categoryMap.value[id] || '未分类'
  }

  function coverUrl(row) {
    return row.cover || '/covers/other-1.svg'
  }

  function isSelectable(row) {
    return canSelectItem(row, userStore)
  }

  function editReason(row) {
    return editDisabledReason(row, userStore)
  }

  function shelfReason(row) {
    return shelfDisabledReason(row, userStore)
  }

  function deleteReason(row) {
    return deleteDisabledReason(row, userStore)
  }

  async function ensureCategories() {
    if (itemStore.categories.length) return
    try {
      await itemStore.fetchCategories()
    } catch {
      // 拦截器已提示
    }
  }

  function applyRouteQuery() {
    const { categoryId, status } = route.query
    let changed = false
    if (typeof categoryId === 'string' && categoryId) {
      itemStore.query.categoryId = categoryId
      changed = true
    }
    if (typeof status === 'string' && status) {
      itemStore.query.status = status
      changed = true
    }
    if (changed) {
      itemStore.query.page = 1
      router.replace({ path: '/items' })
    }
  }

  function handleSearch() {
    itemStore.query.page = 1
    itemStore.fetchList()
  }

  function handleReset() {
    itemStore.resetQuery()
    itemStore.fetchList()
  }

  function handleFilterChange() {
    itemStore.query.page = 1
    itemStore.fetchList()
  }

  function handlePageChange() {
    itemStore.fetchList()
  }

  function handleSelectionChange(rows) {
    selectedIds.value = rows.map((row) => row.id)
  }

  function goDetail(row) {
    router.push(`/items/${row.id}`)
  }

  async function handleShelf(row) {
    const action = row.status === 'offShelf' ? 'onShelf' : 'offShelf'
    const label = action === 'onShelf' ? '上架' : '下架'
    try {
      await ElMessageBox.confirm(`确定${label}「${row.title}」吗？`, `${label}商品`, {
        type: 'warning',
        confirmButtonText: label,
        cancelButtonText: '取消'
      })
    } catch {
      return
    }
    try {
      await itemStore.updateShelf(row.id, action)
      ElMessage.success(`已${label}`)
      await itemStore.fetchList()
    } catch {
      // 拦截器已提示
    }
  }

  async function handleDelete(row) {
    try {
      await ElMessageBox.confirm(`确定删除「${row.title}」吗？删除后不可恢复。`, '删除商品', {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消'
      })
    } catch {
      return
    }
    try {
      await itemStore.removeItem(row.id)
      ElMessage.success('商品已删除')
      await itemStore.fetchList()
    } catch {
      // 拦截器已提示
    }
  }

  async function handleBatch(action) {
    if (!selectedIds.value.length) return
    const labels = { offShelf: '下架', onShelf: '上架', delete: '删除' }
    try {
      await ElMessageBox.confirm(
        `确定批量${labels[action]}选中的 ${selectedIds.value.length} 件商品吗？`,
        '批量操作',
        {
          type: action === 'delete' ? 'warning' : 'info',
          confirmButtonText: `批量${labels[action]}`,
          cancelButtonText: '取消'
        }
      )
    } catch {
      return
    }
    try {
      const result = await itemStore.batchAction(selectedIds.value, action)
      selectedIds.value = []
      tableRef.value?.clearSelection()
      await itemStore.fetchList()
      if (!result.skipped.length) {
        ElMessage.success(`已成功${labels[action]} ${result.success} 条`)
      } else {
        batchResult.value = result
        batchResultVisible.value = true
      }
    } catch {
      // 拦截器已提示
    }
  }

  async function handleCreated() {
    // 重置筛选保证新发布的商品出现在第一页首行
    const pageSize = itemStore.query.pageSize
    itemStore.resetQuery()
    itemStore.query.pageSize = pageSize
    await itemStore.fetchList()
  }

  onMounted(async () => {
    await ensureCategories()
    applyRouteQuery()
    await itemStore.fetchList()
  })

  onActivated(async () => {
    if (firstActivation) {
      firstActivation = false
      return
    }
    window.scrollTo({ top: savedScrollTop })
    applyRouteQuery()
    await itemStore.fetchList()
  })

  onDeactivated(() => {
    savedScrollTop = window.scrollY
  })

  return {
    itemStore,
    userStore,
    dialogVisible,
    tableRef,
    selectedIds,
    batchResult,
    batchResultVisible,
    sortValue,
    categoryName,
    coverUrl,
    isSelectable,
    editReason,
    shelfReason,
    deleteReason,
    handleSearch,
    handleReset,
    handleFilterChange,
    handlePageChange,
    handleSelectionChange,
    goDetail,
    handleShelf,
    handleDelete,
    handleBatch,
    handleCreated
  }
}
