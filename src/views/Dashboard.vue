<template>
  <div class="page dashboard">
    <div class="page-header">
      <div>
        <h2 class="page-title">数据概览</h2>
        <p class="page-subtitle">所有统计与商品、订单列表使用同一份数据实时计算</p>
      </div>
      <div class="toolbar">
        <el-button @click="router.push('/items')">商品列表</el-button>
        <el-button @click="router.push('/orders')">订单管理</el-button>
        <el-button @click="router.push('/favorites')">我的收藏</el-button>
      </div>
    </div>

    <div v-if="loading" class="stat-grid">
      <div v-for="index in 4" :key="index" class="stat-skeleton">
        <el-skeleton :rows="2" animated />
      </div>
    </div>
    <div v-else class="stat-grid">
      <StatCard
        title="商品总数"
        :value="stats.totalItems"
        icon="Goods"
        color="#409eff"
        hint="含在售、预订、售出与下架"
        clickable
        @click="router.push('/items')"
      />
      <StatCard
        title="在售商品"
        :value="stats.onSaleCount"
        icon="Sell"
        color="#67c23a"
        hint="可被检索并下单"
        clickable
        @click="router.push({ path: '/items', query: { status: 'onSale' } })"
      />
      <StatCard
        title="订单总数"
        :value="stats.orderCount"
        icon="Tickets"
        color="#e6a23c"
        hint="全部买卖订单"
        clickable
        @click="router.push('/orders')"
      />
      <StatCard
        title="累计成交额"
        :value="formatPrice(stats.completedAmount)"
        icon="Wallet"
        color="#9254de"
        hint="仅统计已完成订单"
        clickable
        @click="router.push({ path: '/orders', query: { status: 'completed' } })"
      />
    </div>

    <div class="chart-grid">
      <ChartCard
        class="chart-bar"
        title="各分类在售商品数"
        :option="categoryOption"
        :loading="loading"
        :empty="!loading && !stats.categoryStats?.length"
        @chart-click="handleCategoryClick"
      />
      <ChartCard
        class="chart-pie"
        title="订单状态占比"
        :option="orderStatusOption"
        :loading="loading"
        :empty="!loading && !stats.orderStatusStats?.length"
        @chart-click="handleOrderStatusClick"
      />
      <ChartCard
        class="chart-line"
        title="近 7 天新增发布"
        :option="publishTrendOption"
        :loading="loading"
        :empty="!loading && !stats.last7Days?.some((item) => item.value > 0)"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, inject, onActivated, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import StatCard from '@/components/StatCard.vue'
import ChartCard from '@/components/ChartCard.vue'
import { getOverview } from '@/api/stats'
import { formatPrice } from '@/utils/format'

defineOptions({ name: 'Dashboard' })

const router = useRouter()
const palette = inject('chartPalette', null)
const loading = ref(true)
const stats = ref({
  totalItems: 0,
  onSaleCount: 0,
  orderCount: 0,
  completedAmount: 0,
  categoryStats: [],
  orderStatusStats: [],
  last7Days: []
})

const colors = computed(
  () =>
    palette?.value?.series || ['#409eff', '#36cfc9', '#67c23a', '#e6a23c', '#f56c6c', '#9254de']
)

const categoryOption = computed(() => {
  const rows = stats.value.categoryStats || []
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 8, right: 16, top: 24, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: rows.map((row) => row.name) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        type: 'bar',
        name: '在售数量',
        barMaxWidth: 38,
        data: rows.map((row) => row.value),
        itemStyle: { color: colors.value[0], borderRadius: [6, 6, 0, 0] }
      }
    ]
  }
})

const orderStatusOption = computed(() => {
  const rows = stats.value.orderStatusStats || []
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, left: 'center' },
    series: [
      {
        type: 'pie',
        name: '订单状态',
        radius: ['42%', '68%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        label: { formatter: '{b} {c} 单' },
        data: rows.map((row, index) => ({
          name: row.name,
          value: row.value,
          itemStyle: { color: colors.value[index % colors.value.length] }
        }))
      }
    ]
  }
})

const publishTrendOption = computed(() => {
  const rows = stats.value.last7Days || []
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 8, right: 16, top: 24, bottom: 4, containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: rows.map((row) => row.label) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        type: 'line',
        name: '新增发布',
        smooth: true,
        symbolSize: 7,
        data: rows.map((row) => row.value),
        lineStyle: { width: 3, color: colors.value[1] },
        itemStyle: { color: colors.value[1] },
        areaStyle: { color: 'rgba(54, 207, 201, 0.14)' }
      }
    ]
  }
})

function handleCategoryClick(params) {
  const row = stats.value.categoryStats?.[params.dataIndex]
  if (!row) return
  router.push({ path: '/items', query: { categoryId: row.id } })
}

function handleOrderStatusClick(params) {
  const row = stats.value.orderStatusStats?.[params.dataIndex]
  if (!row) return
  router.push({ path: '/orders', query: { status: row.status } })
}

let firstActivation = true

async function loadStats(showLoading = true) {
  if (showLoading) loading.value = true
  try {
    stats.value = await getOverview()
  } catch {
    // 拦截器已提示，保留默认 0 值
  } finally {
    if (showLoading) loading.value = false
  }
}

onMounted(() => loadStats(true))

onActivated(() => {
  if (firstActivation) {
    firstActivation = false
    return
  }
  // 从列表页返回时静默刷新，避免统计数字与列表不一致
  loadStats(false)
})
</script>

<style scoped>
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-skeleton {
  padding: 20px;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
}

.chart-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
}

.chart-grid > * {
  min-width: 0;
}

.chart-line {
  grid-column: 1 / -1;
}

@media (max-width: 1100px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .chart-grid {
    grid-template-columns: 1fr;
  }
}
</style>
