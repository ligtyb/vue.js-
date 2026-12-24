<template>
  <div class="page order-list-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">订单管理</h2>
        <p class="page-subtitle">
          下单即锁货，取消自动回滚商品状态；管理员可取消进行中的异常订单
        </p>
      </div>
    </div>

    <section class="panel list-panel">
      <SearchBar
        v-model="orderStore.query.keyword"
        :loading="orderStore.loading"
        placeholder="搜索商品标题、买家或卖家"
        @search="handleSearch"
        @reset="handleReset"
      >
        <el-select
          v-model="orderStore.query.status"
          class="status-select"
          placeholder="订单状态"
          clearable
          @change="handleFilterChange"
        >
          <el-option
            v-for="(meta, value) in ORDER_STATUS_META"
            :key="value"
            :label="meta.label"
            :value="value"
          />
        </el-select>
      </SearchBar>

      <el-table
        v-loading="orderStore.loading"
        :data="orderStore.list"
        row-key="id"
        class="order-table"
      >
        <el-table-column label="订单号" width="125">
          <template #default="{ row }">
            <span class="order-id">{{ row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="商品" min-width="190">
          <template #default="{ row }">
            <div class="item-cell">
              <el-image
                class="item-cell__cover"
                :src="row.cover || '/covers/other-1.svg'"
                fit="cover"
              />
              <div class="item-cell__text">
                <div class="item-cell__title" :title="row.itemTitle">{{ row.itemTitle }}</div>
                <div class="item-cell__sub">
                  卖家：{{ row.sellerName }} · 买家：{{ row.buyerName }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="90">
          <template #default="{ row }">{{ formatPrice(row.itemPrice) }}</template>
        </el-table-column>
        <el-table-column label="交易方式" width="90">
          <template #default="{ row }">
            {{ TRADE_TYPE_LABELS[row.tradeType] || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="150">
          <template #default="{ row }">
            <div class="status-cell">
              <StatusTag type="orderStatus" :value="row.status" />
              <el-tag v-if="isOverdue(row)" type="warning" size="small" effect="dark" round>
                超 24h 未确认
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="135">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <div class="row-actions">
              <el-tooltip :disabled="row.itemExists" content="商品已删除" placement="top">
                <span>
                  <el-button
                    link
                    type="primary"
                    :disabled="!row.itemExists"
                    @click="router.push(`/items/${row.itemId}`)"
                  >
                    查看商品
                  </el-button>
                </span>
              </el-tooltip>
              <el-button v-if="canPay(row)" link type="primary" @click="handleAction(row, 'pay')">
                确认交易
              </el-button>
              <el-button
                v-if="canComplete(row)"
                link
                type="success"
                @click="handleAction(row, 'complete')"
              >
                确认完成
              </el-button>
              <el-button v-if="canCancel(row)" link type="danger" @click="handleAction(row, 'cancel')">
                取消订单
              </el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无订单" :image-size="80" />
        </template>
      </el-table>

      <PaginationBar
        v-model:page="orderStore.query.page"
        v-model:page-size="orderStore.query.pageSize"
        :total="orderStore.total"
        @change="orderStore.fetchList()"
      />
    </section>
  </div>
</template>

<script setup>
import { onActivated, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import SearchBar from '@/components/SearchBar.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import StatusTag from '@/components/StatusTag.vue'
import { useOrderStore } from '@/stores/order'
import { useUserStore } from '@/stores/user'
import {
  ORDER_STATUS_META,
  TRADE_TYPE_LABELS,
  formatDateTime,
  formatPrice
} from '@/utils/format'

defineOptions({ name: 'OrderList' })

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()
const userStore = useUserStore()
let firstActivation = true

function isOverdue(order) {
  if (order.status !== 'pending') return false
  return Date.now() - new Date(order.createdAt).getTime() > 24 * 60 * 60 * 1000
}

function canPay(order) {
  return order.status === 'pending' && order.buyerId === userStore.currentUserId
}

function canComplete(order) {
  return order.status === 'trading' && order.buyerId === userStore.currentUserId
}

function canCancel(order) {
  if (!['pending', 'trading'].includes(order.status)) return false
  return (
    order.buyerId === userStore.currentUserId ||
    order.sellerId === userStore.currentUserId ||
    userStore.isAdmin
  )
}

function applyRouteQuery() {
  const { status } = route.query
  if (typeof status === 'string' && status) {
    orderStore.query.status = status
    orderStore.query.page = 1
    router.replace({ path: '/orders' })
  }
}

function handleSearch() {
  orderStore.query.page = 1
  orderStore.fetchList()
}

function handleReset() {
  orderStore.resetQuery()
  orderStore.fetchList()
}

function handleFilterChange() {
  orderStore.query.page = 1
  orderStore.fetchList()
}

async function handleAction(order, action) {
  const config = {
    pay: {
      title: '确认交易',
      label: '确认交易',
      message: `确认与卖家开始交易「${order.itemTitle}」吗？`
    },
    complete: {
      title: '确认完成',
      label: '确认完成',
      message: `确认已完成「${order.itemTitle}」的交易吗？商品将标记为已售出。`
    },
    cancel: {
      title: '取消订单',
      label: '取消订单',
      message: `确定取消「${order.itemTitle}」的订单吗？商品会回到在售状态。`
    }
  }[action]
  if (!config) return
  try {
    await ElMessageBox.confirm(config.message, config.title, {
      type: action === 'cancel' ? 'warning' : 'info',
      confirmButtonText: config.label,
      cancelButtonText: '再想想'
    })
  } catch {
    return
  }
  try {
    await orderStore.updateStatus(order.id, action)
    ElMessage.success(`${config.label}成功`)
    await orderStore.fetchList()
  } catch {
    // 拦截器已提示
  }
}

onMounted(async () => {
  applyRouteQuery()
  await orderStore.fetchList()
})

onActivated(async () => {
  if (firstActivation) {
    firstActivation = false
    return
  }
  applyRouteQuery()
  await orderStore.fetchList()
})
</script>

<style scoped>
.list-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.status-select {
  width: 130px;
}

.order-id {
  font-size: 12px;
  color: var(--app-text-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.order-table :deep(.el-table__cell) {
  padding: 6px 0;
}

.status-cell {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}

.row-actions {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 2px;
}
</style>
