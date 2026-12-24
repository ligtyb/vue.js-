<template>
  <div class="page favorite-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">我的收藏</h2>
        <p class="page-subtitle">收藏按账号保存在本机，已删除商品会自动清理</p>
      </div>
      <el-button :loading="loading" @click="loadFavorites">刷新</el-button>
    </div>

    <section class="panel">
      <div v-if="loading" class="favorite-grid">
        <div v-for="index in 4" :key="index" class="favorite-skeleton">
          <el-skeleton :rows="4" animated />
        </div>
      </div>
      <el-empty
        v-else-if="!items.length"
        description="还没有收藏的商品，去商品列表逛逛吧"
        :image-size="90"
      >
        <el-button type="primary" @click="router.push('/items')">去逛商品</el-button>
      </el-empty>
      <div v-else class="favorite-grid">
        <article v-for="item in items" :key="item.id" class="favorite-card">
          <div class="favorite-cover" @click="router.push(`/items/${item.id}`)">
            <el-image
              class="favorite-image"
              :src="item.cover || '/covers/other-1.svg'"
              fit="cover"
            >
              <template #error>
                <div class="cover-fallback">暂无封面</div>
              </template>
            </el-image>
            <StatusTag class="favorite-status" type="itemStatus" :value="item.status" />
          </div>
          <div class="favorite-body">
            <h3 class="favorite-title" :title="item.title" @click="router.push(`/items/${item.id}`)">
              {{ item.title }}
            </h3>
            <div class="favorite-meta">
              <span class="favorite-price">{{ formatPrice(item.price) }}</span>
              <span class="muted">{{ item.sellerName }}</span>
            </div>
            <div class="favorite-footer">
              <span class="muted">{{ fromNow(item.publishTime) }}发布</span>
              <div class="favorite-actions">
                <el-button link type="primary" @click="router.push(`/items/${item.id}`)">
                  查看详情
                </el-button>
                <el-button link type="danger" @click="handleRemove(item)">取消收藏</el-button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onActivated, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import StatusTag from '@/components/StatusTag.vue'
import { getItems } from '@/api/item'
import { useFavoriteStore } from '@/stores/favorite'
import { useUserStore } from '@/stores/user'
import { formatPrice, fromNow } from '@/utils/format'

defineOptions({ name: 'FavoriteList' })

const router = useRouter()
const favoriteStore = useFavoriteStore()
const userStore = useUserStore()
const loading = ref(true)
const items = ref([])
let firstActivation = true

async function loadFavorites() {
  const userId = userStore.currentUserId
  if (!userId) {
    items.value = []
    loading.value = false
    return
  }
  favoriteStore.load(userId)
  loading.value = true
  try {
    if (!favoriteStore.ids.length) {
      items.value = []
      return
    }
    const data = await getItems({ ids: favoriteStore.ids.join(','), pageSize: 100, page: 1 })
    items.value = data.list
    const validIds = data.list.map((item) => item.id)
    // 收藏的商品被删除后留下的悬空 id 在这里自动清理
    if (validIds.length !== favoriteStore.ids.length) {
      favoriteStore.removeIds(validIds)
    }
  } catch {
    items.value = []
  } finally {
    loading.value = false
  }
}

function handleRemove(item) {
  favoriteStore.toggle(item.id)
  items.value = items.value.filter((row) => row.id !== item.id)
  ElMessage.success('已取消收藏')
}

onMounted(loadFavorites)

onActivated(async () => {
  if (firstActivation) {
    firstActivation = false
    return
  }
  await loadFavorites()
})
</script>

<style scoped>
.favorite-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.favorite-skeleton {
  padding: 14px;
  background: var(--app-panel-muted);
  border-radius: 12px;
}

.favorite-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: 16px;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.favorite-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--app-shadow-hover);
}

.favorite-cover {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  cursor: pointer;
  background: var(--app-panel-muted);
}

.favorite-cover::after {
  position: absolute;
  inset: 0;
  pointer-events: none;
  content: '';
  background: linear-gradient(180deg, transparent 55%, rgba(15, 23, 42, 0.28));
  opacity: 0.6;
}

.favorite-image {
  width: 100%;
  height: 100%;
}

.favorite-status {
  position: absolute;
  z-index: 1;
  top: 8px;
  right: 8px;
}

.cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 12px;
  color: var(--app-text-muted);
}

.favorite-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px 14px;
}

.favorite-title {
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  color: var(--app-text);
  white-space: nowrap;
  text-overflow: ellipsis;
  cursor: pointer;
}

.favorite-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.favorite-price {
  font-size: 18px;
  font-weight: 700;
  color: var(--app-danger);
}

.favorite-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px dashed var(--app-border);
}

.favorite-actions {
  display: flex;
  gap: 2px;
}
</style>
