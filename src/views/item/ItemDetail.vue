<template>
  <div class="page item-detail-page">
    <div class="page-header">
      <el-button link type="primary" :icon="ArrowLeft" @click="router.push('/items')">
        返回商品列表
      </el-button>
    </div>

    <section v-if="loading" class="panel">
      <el-skeleton :rows="8" animated />
    </section>

    <section v-else-if="notFound" class="panel empty-panel">
      <el-empty description="商品不存在或已删除">
        <el-button type="primary" @click="router.push('/items')">返回商品列表</el-button>
      </el-empty>
    </section>

    <template v-else-if="detail">
      <section class="panel detail-main">
        <div class="detail-cover">
          <el-image class="cover-image" :src="coverUrl" fit="cover">
            <template #error>
              <div class="cover-fallback">暂无封面</div>
            </template>
          </el-image>
        </div>
        <div class="detail-info">
          <div class="detail-title-row">
            <h2 class="detail-title">{{ detail.title }}</h2>
            <StatusTag type="itemStatus" :value="detail.status" />
          </div>
          <div class="detail-tags">
            <StatusTag type="condition" :value="detail.condition" />
            <el-tag type="info" effect="plain" round size="small">{{ categoryName }}</el-tag>
          </div>
          <div class="price-row">
            <span class="price">{{ formatPrice(detail.price) }}</span>
            <span v-if="detail.originalPrice" class="original-price">
              原价 {{ formatPrice(detail.originalPrice) }}
            </span>
          </div>
          <el-descriptions :column="2" border class="detail-desc">
            <el-descriptions-item label="卖家">{{ detail.sellerName }}</el-descriptions-item>
            <el-descriptions-item label="联系方式">
              {{ detail.contactPhone }}
            </el-descriptions-item>
            <el-descriptions-item label="交易地点">
              {{ detail.tradePlace }}
            </el-descriptions-item>
            <el-descriptions-item label="发布时间">
              {{ formatDateTime(detail.publishTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="浏览量">{{ detail.views }}</el-descriptions-item>
            <el-descriptions-item label="商品编号">{{ detail.id }}</el-descriptions-item>
          </el-descriptions>
          <div class="detail-actions">
            <el-tooltip
              :disabled="!orderDisabledReason"
              :content="orderDisabledReason"
              placement="top"
            >
              <span>
                <el-button
                  type="primary"
                  size="large"
                  :icon="ShoppingCart"
                  :disabled="Boolean(orderDisabledReason)"
                  @click="openOrderDialog"
                >
                  {{ orderDisabledReason ? '暂不可下单' : '立即下单' }}
                </el-button>
              </span>
            </el-tooltip>
            <el-button
              size="large"
              :type="isFavorite ? 'warning' : 'primary'"
              plain
              :icon="isFavorite ? StarFilled : Star"
              @click="handleToggleFavorite"
            >
              {{ isFavorite ? '已收藏' : '收藏' }}
            </el-button>
            <el-tooltip :disabled="!editReason" :content="editReason" placement="top">
              <span>
                <el-button
                  size="large"
                  :disabled="Boolean(editReason)"
                  @click="router.push(`/items/${detail.id}/edit`)"
                >
                  编辑
                </el-button>
              </span>
            </el-tooltip>
            <el-tooltip :disabled="!shelfReason" :content="shelfReason" placement="top">
              <span>
                <el-button size="large" :disabled="Boolean(shelfReason)" @click="handleShelf">
                  {{ shelfLabel }}
                </el-button>
              </span>
            </el-tooltip>
          </div>
        </div>
      </section>

      <section class="panel">
        <h3 class="section-title">商品描述</h3>
        <p class="description">{{ detail.description }}</p>
      </section>

      <ItemMessagePanel :item-id="detail.id" />

      <OrderDialog v-model="orderDialogVisible" :item="detail" @success="refreshDetail" />
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, ShoppingCart, Star, StarFilled } from '@element-plus/icons-vue'
import StatusTag from '@/components/StatusTag.vue'
import ItemMessagePanel from '@/components/ItemMessagePanel.vue'
import OrderDialog from '@/components/OrderDialog.vue'
import { useItemStore } from '@/stores/item'
import { useUserStore } from '@/stores/user'
import { useFavoriteStore } from '@/stores/favorite'
import { formatDateTime, formatPrice } from '@/utils/format'
import { editDisabledReason, shelfDisabledReason } from '@/utils/permission'

defineOptions({ name: 'ItemDetail' })

const route = useRoute()
const router = useRouter()
const itemStore = useItemStore()
const userStore = useUserStore()
const favoriteStore = useFavoriteStore()

const loading = ref(true)
const notFound = ref(false)
const orderDialogVisible = ref(false)

const detail = computed(() => itemStore.detail)
const coverUrl = computed(() => detail.value?.cover || '/covers/other-1.svg')
const categoryName = computed(() => {
  const matched = itemStore.categories.find((category) => category.id === detail.value?.categoryId)
  return matched?.name || '未分类'
})
const isFavorite = computed(() => {
  if (!detail.value) return false
  return favoriteStore.isFavorite(detail.value.id)
})

const orderDisabledReason = computed(() => {
  if (!detail.value) return '商品不存在'
  if (userStore.isAdmin) return '管理员账号不参与交易'
  if (detail.value.sellerId === userStore.currentUserId) return '不能购买自己发布的商品'
  if (detail.value.status === 'onSale') return ''
  if (detail.value.status === 'reserved') return '该商品已被预订，看看别的吧'
  if (detail.value.status === 'sold') return '该商品已售出'
  return '该商品已下架'
})

const editReason = computed(() =>
  detail.value ? editDisabledReason(detail.value, userStore) : '商品不存在'
)
const shelfReason = computed(() =>
  detail.value ? shelfDisabledReason(detail.value, userStore) : '商品不存在'
)
const shelfLabel = computed(() => (detail.value?.status === 'offShelf' ? '重新上架' : '下架'))

async function loadDetail() {
  loading.value = true
  notFound.value = false
  try {
    // 只有详情页正常浏览才计数浏览量
    await itemStore.fetchDetail(route.params.id, true)
    if (!itemStore.categories.length) {
      await itemStore.fetchCategories().catch(() => {})
    }
  } catch {
    notFound.value = true
  } finally {
    loading.value = false
  }
}

async function refreshDetail() {
  try {
    await itemStore.fetchDetail(route.params.id, false)
  } catch {
    notFound.value = true
  }
}

function handleToggleFavorite() {
  if (!detail.value) return
  const added = favoriteStore.toggle(detail.value.id)
  if (added === null) {
    ElMessage.warning('收藏状态未初始化，请刷新重试')
    return
  }
  ElMessage.success(added ? '已加入收藏' : '已取消收藏')
}

function openOrderDialog() {
  if (orderDisabledReason.value || !detail.value) return
  orderDialogVisible.value = true
}

async function handleShelf() {
  if (!detail.value) return
  const action = detail.value.status === 'offShelf' ? 'onShelf' : 'offShelf'
  const label = action === 'onShelf' ? '上架' : '下架'
  try {
    await ElMessageBox.confirm(`确定${label}「${detail.value.title}」吗？`, `${label}商品`, {
      type: 'warning',
      confirmButtonText: label,
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  try {
    await itemStore.updateShelf(detail.value.id, action)
    ElMessage.success(`已${label}`)
    await refreshDetail()
  } catch {
    // 拦截器已提示
  }
}

onMounted(loadDetail)
</script>

<style scoped>
.empty-panel {
  padding: 40px 20px;
}

.detail-main {
  position: relative;
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  gap: 24px;
  overflow: hidden;
}

.detail-main::before {
  position: absolute;
  top: -140px;
  right: -120px;
  width: 320px;
  height: 320px;
  pointer-events: none;
  content: '';
  background: radial-gradient(circle, var(--app-primary-soft), transparent 70%);
  border-radius: 50%;
}

.detail-cover {
  position: relative;
  z-index: 1;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: var(--app-panel-muted);
  border: 1px solid var(--app-border);
  border-radius: 16px;
  box-shadow: var(--app-shadow);
}

.cover-image {
  width: 100%;
  height: 100%;
}

.cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 13px;
  color: var(--app-text-muted);
}

.detail-info {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.detail-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.detail-title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--app-text);
}

.detail-tags {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 12px 16px;
  margin: 16px 0;
  background: linear-gradient(90deg, var(--app-primary-soft), transparent 82%);
  border-radius: 12px;
}

.price {
  font-size: 28px;
  font-weight: 700;
  color: var(--app-danger);
  background: linear-gradient(90deg, #f97316, #ef4444);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.original-price {
  font-size: 13px;
  color: var(--app-text-muted);
  text-decoration: line-through;
}

.detail-desc {
  margin-bottom: 16px;
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 700;
  color: var(--app-text);
}

.section-title::before {
  width: 4px;
  height: 16px;
  content: '';
  background: linear-gradient(180deg, var(--app-primary), var(--app-accent));
  border-radius: 999px;
}

.description {
  font-size: 14px;
  line-height: 1.8;
  color: var(--app-text-secondary);
  white-space: pre-wrap;
}

@media (max-width: 900px) {
  .detail-main {
    grid-template-columns: 1fr;
  }
}
</style>
