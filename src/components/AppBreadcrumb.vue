<template>
  <el-breadcrumb separator="/" class="app-breadcrumb">
    <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
    <el-breadcrumb-item v-if="parentCrumb">{{ parentCrumb.title }}</el-breadcrumb-item>
    <el-breadcrumb-item v-if="currentTitle">{{ currentTitle }}</el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

// 详情/编辑页挂在布局下一级，路由 matched 里没有“商品管理”，这里补一条面包屑
const parentCrumb = computed(() => {
  if (route.path.startsWith('/items') && route.name !== 'ItemList') {
    return { title: '商品管理', to: '/items' }
  }
  return null
})

const currentTitle = computed(() => {
  if (route.path === '/dashboard') return ''
  return route.meta?.title || ''
})
</script>

<style scoped>
.app-breadcrumb {
  font-size: 13px;
}
</style>
