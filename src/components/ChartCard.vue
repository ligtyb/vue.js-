<template>
  <div class="chart-card">
    <div class="chart-head">
      <div class="chart-title">{{ title }}</div>
      <slot name="extra" />
    </div>
    <div v-if="loading" class="chart-skeleton">
      <el-skeleton :rows="5" animated />
    </div>
    <div v-else-if="empty" class="chart-empty">
      <el-empty description="还没有可展示的数据" :image-size="68" />
    </div>
    <div v-else ref="chartEl" class="chart-body" />
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount, nextTick, inject, computed } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  title: { type: String, default: '' },
  option: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
  empty: { type: Boolean, default: false }
})
const emit = defineEmits(['chartClick'])

const chartEl = ref()
const palette = inject('chartPalette', null)
let chart = null
let observer = null

function themeOption(baseOption) {
  const base = baseOption || {}
  const p = palette?.value
  if (!p) return base
  const option = JSON.parse(JSON.stringify(base))
  option.textStyle = { ...(option.textStyle || {}), color: p.text }
  if (option.tooltip) {
    option.tooltip = {
      ...option.tooltip,
      backgroundColor: p.tooltipBg,
      borderColor: p.tooltipBorder,
      textStyle: { ...(option.tooltip.textStyle || {}), color: p.text }
    }
  }
  if (option.legend) {
    option.legend = {
      ...option.legend,
      textStyle: { ...(option.legend.textStyle || {}), color: p.subText }
    }
  }
  const paintAxis = (axis) => {
    if (!axis) return
    const list = Array.isArray(axis) ? axis : [axis]
    list.forEach((item) => {
      item.axisLabel = { ...(item.axisLabel || {}), color: p.subText }
      item.axisLine = {
        ...(item.axisLine || {}),
        lineStyle: { ...(item.axisLine?.lineStyle || {}), color: p.axis }
      }
      item.nameTextStyle = { ...(item.nameTextStyle || {}), color: p.subText }
      item.splitLine = {
        ...(item.splitLine || {}),
        lineStyle: { ...(item.splitLine?.lineStyle || {}), color: p.split }
      }
    })
  }
  paintAxis(option.xAxis)
  paintAxis(option.yAxis)
  if (Array.isArray(option.series)) {
    option.series.forEach((series, index) => {
      if (!series.color) series.color = p.series[index % p.series.length]
      if (series.label) series.label = { ...series.label, color: p.text }
    })
  }
  return option
}

function render() {
  if (!chartEl.value) return
  if (!chart) {
    chart = echarts.init(chartEl.value)
    chart.on('click', (params) => emit('chartClick', params))
  }
  chart.setOption(themeOption(props.option), true)
}

watch(chartEl, (el) => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (!el) return
  observer = new ResizeObserver(() => {
    if (chart && el.clientWidth > 0 && el.clientHeight > 0) chart.resize()
  })
  observer.observe(el)
  nextTick(render)
})

watch(
  () => [props.option, palette?.value],
  () => {
    if (!props.loading && !props.empty) nextTick(render)
  },
  { deep: true }
)

const empty = computed(() => props.empty)

onBeforeUnmount(() => {
  if (observer) observer.disconnect()
  if (chart) {
    chart.dispose()
    chart = null
  }
})
</script>

<style scoped>
.chart-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  padding: 16px 18px;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
  transition:
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.chart-card:hover {
  box-shadow: var(--app-shadow-hover);
}

.chart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--app-text);
}

.chart-title::before {
  width: 4px;
  height: 16px;
  content: '';
  background: linear-gradient(180deg, var(--app-primary), var(--app-accent));
  border-radius: 999px;
}

.chart-body {
  width: 100%;
  min-width: 0;
  height: 268px;
  overflow: hidden;
}

.chart-skeleton {
  padding: 8px 4px;
}

.chart-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 268px;
}
</style>
