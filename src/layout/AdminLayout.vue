<template>
  <div class="admin-layout">
    <aside class="sidebar" :class="{ 'is-collapsed': appStore.sidebarCollapsed }">
      <div class="brand">
        <div class="brand-mark">拾</div>
        <span v-if="!appStore.sidebarCollapsed" class="brand-name">拾光集市</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="false"
        router
        class="side-menu"
      >
        <el-menu-item v-for="item in menus" :key="item.path" :index="item.path">
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>
      <div v-if="!appStore.sidebarCollapsed" class="sidebar-footer">校园闲置 · 当面交易</div>
    </aside>

    <div class="layout-main" :style="{ marginLeft: sidebarWidth }">
      <header class="topbar">
        <div class="topbar-left">
          <el-button
            text
            class="icon-btn"
            :aria-label="appStore.sidebarCollapsed ? '展开菜单' : '折叠菜单'"
            @click="appStore.toggleSidebar()"
          >
            <el-icon :size="20">
              <component :is="appStore.sidebarCollapsed ? 'Expand' : 'Fold'" />
            </el-icon>
          </el-button>
          <span class="topbar-title">{{ route.meta?.title || '拾光集市' }}</span>
          <el-tag
            v-permission="['admin']"
            class="role-tag"
            size="small"
            type="warning"
            effect="plain"
            round
          >
            管理员
          </el-tag>
        </div>
        <div class="topbar-right">
          <el-tooltip
            :content="appStore.isDark ? '切换到浅色主题' : '切换到深色主题'"
            placement="bottom"
          >
            <el-button text circle class="icon-btn" @click="appStore.toggleTheme()">
              <el-icon :size="18">
                <component :is="appStore.isDark ? 'Sunny' : 'Moon'" />
              </el-icon>
            </el-button>
          </el-tooltip>
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-entry">
              <el-avatar :size="30" class="user-avatar">
                {{ userStore.nickname.slice(0, 1) }}
              </el-avatar>
              <span class="user-name">{{ userStore.nickname }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人信息</el-dropdown-item>
                <el-dropdown-item v-if="userStore.isAdmin" command="reset">
                  重置演示数据
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="content">
        <div class="content-top">
          <AppBreadcrumb />
        </div>
        <router-view v-slot="{ Component, route: currentRoute }">
          <transition name="fade" mode="out-in">
            <keep-alive :include="appStore.cachedViews">
              <component :is="Component" :key="currentRoute.path" />
            </keep-alive>
          </transition>
        </router-view>
      </main>
    </div>

    <el-dialog v-model="profileVisible" title="个人信息" width="420px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="用户名">
          {{ userStore.profile?.username }}
        </el-descriptions-item>
        <el-descriptions-item label="昵称">
          {{ userStore.profile?.nickname }}
        </el-descriptions-item>
        <el-descriptions-item label="学院">
          {{ userStore.profile?.college }}
        </el-descriptions-item>
        <el-descriptions-item label="角色">
          {{ ROLE_LABELS[userStore.profile?.role] || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="手机号">
          {{ userStore.profile?.phone }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button type="primary" @click="profileVisible = false">知道了</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, provide, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import AppBreadcrumb from '@/components/AppBreadcrumb.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { resetDemoData } from '@/api/system'
import { ROLE_LABELS } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()
const profileVisible = ref(false)

const sidebarWidth = computed(() =>
  appStore.sidebarCollapsed
    ? 'var(--app-sidebar-collapsed-width)'
    : 'var(--app-sidebar-width)'
)

// 详情/编辑页高亮“商品管理”
const activeMenu = computed(() => route.meta?.activeMenu || route.path)

// 菜单由路由配置生成，保证菜单与路由表永远一致
const menuOrder = ['/dashboard', '/items', '/orders', '/favorites', '/users']
const menus = computed(() => {
  const routes = router.getRoutes().filter((item) => {
    if (!item.meta?.title || !item.meta?.icon || item.meta?.activeMenu) return false
    const roles = item.meta?.roles
    return !roles || roles.some((role) => userStore.roles.includes(role))
  })
  return menuOrder
    .map((path) => routes.find((item) => item.path === path))
    .filter(Boolean)
    .map((item) => ({ path: item.path, title: item.meta.title, icon: item.meta.icon }))
})

// 图表统一从布局这里取主题色板，避免每个图表各写一套配色
const chartPalette = computed(() => {
  if (appStore.isDark) {
    return {
      text: '#e6ecf8',
      subText: '#a6b3c9',
      axis: '#7c8aa4',
      split: 'rgba(148, 163, 184, 0.18)',
      tooltipBg: '#131e33',
      tooltipBorder: '#24324c',
      series: ['#4f6ef7', '#22c1c3', '#34d399', '#f59e0b', '#f472b6', '#8b5cf6']
    }
  }
  return {
    text: '#1b2437',
    subText: '#64708a',
    axis: '#c2cbe0',
    split: 'rgba(148, 163, 184, 0.25)',
    tooltipBg: '#ffffff',
    tooltipBorder: '#e6ebf5',
    series: ['#4f6ef7', '#22c1c3', '#34d399', '#f59e0b', '#f472b6', '#8b5cf6']
  }
})
provide('chartPalette', chartPalette)

async function handleCommand(command) {
  if (command === 'profile') {
    profileVisible.value = true
    return
  }
  if (command === 'reset') {
    try {
      await ElMessageBox.confirm(
        '重置后新增、编辑、订单和留言都会恢复为种子数据，确定继续吗？',
        '重置演示数据',
        { type: 'warning', confirmButtonText: '重置', cancelButtonText: '取消' }
      )
      await resetDemoData()
      ElMessage.success('演示数据已重置，页面即将刷新')
      setTimeout(() => window.location.reload(), 400)
    } catch {
      // 取消或失败都无需额外处理
    }
    return
  }
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定退出登录吗？', '退出登录', {
        type: 'warning',
        confirmButtonText: '退出',
        cancelButtonText: '取消'
      })
      await userStore.logout()
      ElMessage.success('已退出登录')
      router.replace('/login')
    } catch {
      // 取消退出
    }
  }
}
</script>
