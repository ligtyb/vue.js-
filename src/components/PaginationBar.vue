<template>
  <div class="pagination-bar">
    <span class="pagination-total">共 {{ total }} 条</span>
    <el-pagination
      background
      :current-page="page"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total="total"
      layout="sizes, prev, pager, next, jumper"
      @current-change="handlePageChange"
      @size-change="handleSizeChange"
    />
  </div>
</template>

<script setup>
const props = defineProps({
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 },
  total: { type: Number, default: 0 },
  pageSizes: { type: Array, default: () => [5, 10, 20] }
})
const emit = defineEmits(['update:page', 'update:pageSize', 'change'])

function handlePageChange(page) {
  emit('update:page', page)
  emit('change', { page, pageSize: props.pageSize })
}

function handleSizeChange(size) {
  // 改每页条数时把页码重置到第 1 页，并且只发一次请求
  emit('update:pageSize', size)
  emit('update:page', 1)
  emit('change', { page: 1, pageSize: size })
}
</script>

<style scoped>
.pagination-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 14px;
}

.pagination-total {
  font-size: 13px;
  color: var(--app-text-secondary);
}
</style>
