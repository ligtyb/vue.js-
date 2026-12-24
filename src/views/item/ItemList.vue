<template>
  <div class="page item-list-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">商品管理</h2>
        <p class="page-subtitle">
          共 {{ itemStore.total }} 件商品，支持关键词检索、分类筛选与批量上下架
        </p>
      </div>
      <div class="toolbar">
        <span v-if="userStore.isAdmin" class="muted">管理员账号不发布商品</span>
        <el-button v-else type="primary" :icon="Plus" @click="dialogVisible = true">
          发布闲置
        </el-button>
      </div>
    </div>

    <section class="panel list-panel">
      <SearchBar
        v-model="itemStore.query.keyword"
        :loading="itemStore.loading"
        placeholder="搜索标题、描述或卖家"
        @search="handleSearch"
        @reset="handleReset"
      >
        <el-select
          v-model="itemStore.query.categoryId"
          class="filter-select"
          placeholder="分类"
          clearable
          @change="handleFilterChange"
        >
          <el-option
            v-for="category in itemStore.categories"
            :key="category.id"
            :label="category.name"
            :value="category.id"
          />
        </el-select>
        <el-select
          v-model="itemStore.query.status"
          class="filter-select"
          placeholder="状态"
          clearable
          @change="handleFilterChange"
        >
          <el-option
            v-for="(meta, value) in ITEM_STATUS_META"
            :key="value"
            :label="meta.label"
            :value="value"
          />
        </el-select>
        <el-select
          v-model="itemStore.query.condition"
          class="filter-select"
          placeholder="成色"
          clearable
          @change="handleFilterChange"
        >
          <el-option
            v-for="option in CONDITION_OPTIONS"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-select v-model="sortValue" class="filter-select sort-select" placeholder="排序">
          <el-option label="最新发布" value="publishTime-desc" />
          <el-option label="最早发布" value="publishTime-asc" />
          <el-option label="价格从低到高" value="price-asc" />
          <el-option label="价格从高到低" value="price-desc" />
        </el-select>
        <el-switch
          v-if="!userStore.isAdmin"
          v-model="itemStore.query.onlyMine"
          active-text="只看我的"
          @change="handleFilterChange"
        />
      </SearchBar>

      <div class="toolbar list-toolbar">
        <span class="muted">已选 {{ selectedIds.length }} 项</span>
        <el-button :icon="Download" :disabled="!selectedIds.length" @click="handleBatch('offShelf')">
          批量下架
        </el-button>
        <el-button :icon="Upload" :disabled="!selectedIds.length" @click="handleBatch('onShelf')">
          批量上架
        </el-button>
        <el-button
          type="danger"
          plain
          :icon="Delete"
          :disabled="!selectedIds.length"
          @click="handleBatch('delete')"
        >
          批量删除
        </el-button>
        <span class="muted">只能勾选在售或已下架、且有权限操作的商品</span>
      </div>

      <el-table
        ref="tableRef"
        v-loading="itemStore.loading"
        :data="itemStore.list"
        row-key="id"
        class="item-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="44" :selectable="isSelectable" reserve-selection />
        <el-table-column label="商品" min-width="200">
          <template #default="{ row }">
            <div class="item-cell">
              <el-image class="item-cell__cover" :src="coverUrl(row)" fit="cover">
                <template #error>
                  <div class="cover-fallback">暂无图</div>
                </template>
              </el-image>
              <div class="item-cell__text">
                <div class="item-cell__title" :title="row.title">{{ row.title }}</div>
                <div class="item-cell__sub">
                  卖家：{{ row.sellerName }} · 浏览 {{ row.views }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="80">
          <template #default="{ row }">{{ categoryName(row.categoryId) }}</template>
        </el-table-column>
        <el-table-column label="成色" width="120">
          <template #default="{ row }">
            <StatusTag type="condition" :value="row.condition" />
          </template>
        </el-table-column>
        <el-table-column label="售价" width="90">
          <template #default="{ row }">{{ formatPrice(row.price) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <StatusTag type="itemStatus" :value="row.status" />
          </template>
        </el-table-column>
        <el-table-column label="发布时间" width="135">
          <template #default="{ row }">{{ formatDateTime(row.publishTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="190" fixed="right">
          <template #default="{ row }">
            <div class="row-actions">
              <el-button link type="primary" @click="goDetail(row)">详情</el-button>
              <el-tooltip
                :disabled="!editReason(row)"
                :content="editReason(row)"
                placement="top"
              >
                <span>
                  <el-button
                    link
                    type="primary"
                    :disabled="Boolean(editReason(row))"
                    @click="router.push(`/items/${row.id}/edit`)"
                  >
                    编辑
                  </el-button>
                </span>
              </el-tooltip>
              <el-tooltip
                :disabled="!shelfReason(row)"
                :content="shelfReason(row)"
                placement="top"
              >
                <span>
                  <el-button
                    link
                    type="primary"
                    :disabled="Boolean(shelfReason(row))"
                    @click="handleShelf(row)"
                  >
                    {{ row.status === 'offShelf' ? '上架' : '下架' }}
                  </el-button>
                </span>
              </el-tooltip>
              <el-tooltip
                :disabled="!deleteReason(row)"
                :content="deleteReason(row)"
                placement="top"
              >
                <span>
                  <el-button
                    link
                    type="danger"
                    :disabled="Boolean(deleteReason(row))"
                    @click="handleDelete(row)"
                  >
                    删除
                  </el-button>
                </span>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无符合条件的商品" :image-size="80" />
        </template>
      </el-table>

      <PaginationBar
        v-model:page="itemStore.query.page"
        v-model:page-size="itemStore.query.pageSize"
        :total="itemStore.total"
        @change="handlePageChange"
      />
    </section>

    <ItemFormDialog
      v-model="dialogVisible"
      :categories="itemStore.categories"
      @success="handleCreated"
    />

    <el-dialog v-model="batchResultVisible" title="批量操作结果" width="520px">
      <p class="batch-summary">
        成功 {{ batchResult.success }} 条，跳过 {{ batchResult.skipped.length }} 条
      </p>
      <el-table v-if="batchResult.skipped.length" :data="batchResult.skipped" size="small">
        <el-table-column label="商品" min-width="180">
          <template #default="{ row }">{{ row.title || row.id }}</template>
        </el-table-column>
        <el-table-column label="跳过原因" prop="reason" />
      </el-table>
      <template #footer>
        <el-button type="primary" @click="batchResultVisible = false">知道了</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { Delete, Download, Plus, Upload } from '@element-plus/icons-vue'
import SearchBar from '@/components/SearchBar.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import StatusTag from '@/components/StatusTag.vue'
import ItemFormDialog from '@/components/ItemFormDialog.vue'
import { useItemListPage } from '@/composables/useItemList'
import {
  CONDITION_OPTIONS,
  ITEM_STATUS_META,
  formatDateTime,
  formatPrice
} from '@/utils/format'

defineOptions({ name: 'ItemList' })

const router = useRouter()
const {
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
} = useItemListPage()
</script>

<style scoped>
.list-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.filter-select {
  width: 120px;
}

.sort-select {
  width: 140px;
}

.list-toolbar {
  padding: 12px 14px;
  background: var(--app-panel-muted);
  border: 1px solid var(--app-border);
  border-radius: 12px;
}

.item-table {
  width: 100%;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-wrap: nowrap;
}

.cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 11px;
  color: var(--app-text-muted);
}

.batch-summary {
  margin-bottom: 10px;
  font-size: 14px;
  color: var(--app-text);
}
</style>
