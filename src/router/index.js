import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'
import { registerRouteReset } from './reset'

const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    name: 'AdminLayout',
    component: () => import('@/layout/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页', icon: 'HomeFilled', keepAlive: true }
      },
      {
        path: 'items',
        name: 'ItemList',
        component: () => import('@/views/item/ItemList.vue'),
        meta: { title: '商品管理', icon: 'Goods', keepAlive: true }
      },
      {
        path: 'items/:id',
        name: 'ItemDetail',
        component: () => import('@/views/item/ItemDetail.vue'),
        meta: { title: '商品详情', icon: 'Goods', activeMenu: '/items' }
      },
      {
        path: 'items/:id/edit',
        name: 'ItemEdit',
        component: () => import('@/views/item/ItemEdit.vue'),
        meta: { title: '编辑商品', icon: 'EditPen', activeMenu: '/items' }
      },
      {
        path: 'orders',
        name: 'OrderList',
        component: () => import('@/views/OrderList.vue'),
        meta: { title: '订单管理', icon: 'Tickets', keepAlive: true }
      },
      {
        path: 'favorites',
        name: 'FavoriteList',
        component: () => import('@/views/FavoriteList.vue'),
        meta: { title: '我的收藏', icon: 'Star', keepAlive: true }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面不存在' }
  }
]

/** 只有真正有角色差异的路由才放异步表，演示按角色 addRoute */
const asyncRoutes = [
  {
    path: 'users',
    name: 'UserList',
    component: () => import('@/views/UserList.vue'),
    meta: { title: '用户管理', icon: 'User', roles: ['admin'] }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoutes
})

/** 只接受站内路径，防止 redirect 参数被利用成开放跳转 */
export function sanitizeRedirect(value) {
  const target = Array.isArray(value) ? value[0] : value
  if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')) {
    return target
  }
  return ''
}

function getCachedViewNames(userStore) {
  return router
    .getRoutes()
    .filter((route) => {
      if (!route.meta?.keepAlive) return false
      const roles = route.meta.roles
      return !roles || roles.some((role) => userStore.roles.includes(role))
    })
    .map((route) => String(route.name))
}

function addAllowedRoutes(userStore) {
  asyncRoutes.forEach((route) => {
    const roles = route.meta?.roles
    const allowed = !roles || roles.some((role) => userStore.roles.includes(role))
    if (!allowed) return
    router.addRoute('AdminLayout', route)
    if (!userStore._routeNames.includes(route.name)) userStore._routeNames.push(route.name)
  })
  userStore.routesLoaded = true
}

// 退出登录时移除动态路由，换账号不会残留上一个角色的路由
registerRouteReset(() => {
  asyncRoutes.forEach((route) => {
    if (router.hasRoute(route.name)) router.removeRoute(route.name)
  })
})

router.beforeEach(async (to) => {
  const userStore = useUserStore()
  const appStore = useAppStore()

  if (!userStore.token) {
    if (to.path === '/login' || to.name === 'NotFound') return true
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.path === '/login') {
    return sanitizeRedirect(to.query.redirect) || '/dashboard'
  }

  if (!userStore.routesLoaded) {
    // 同时负责刷新后恢复 profile 与当前账号的收藏内存镜像
    const restored = await userStore.restore()
    if (!restored) {
      await userStore.logout()
      return { path: '/login', query: { redirect: to.fullPath } }
    }
    addAllowedRoutes(userStore)
    appStore.setCachedViews(getCachedViewNames(userStore))
    // 动态路由挂载后必须重新解析当前地址，否则首次直达会命中 404
    return { path: to.path, query: to.query, hash: to.hash, replace: true }
  }

  const inaccessible = asyncRoutes.find((route) => {
    if (`/${route.path}` !== to.path) return false
    const roles = route.meta?.roles
    return roles && !roles.some((role) => userStore.roles.includes(role))
  })
  if (inaccessible) {
    ElMessage.warning('无权访问该页面')
    return '/dashboard'
  }

  if (to.meta.roles && !to.meta.roles.some((role) => userStore.roles.includes(role))) {
    ElMessage.warning('无权访问该页面')
    return '/dashboard'
  }

  return true
})

router.afterEach((to) => {
  const title = to.meta?.title
  document.title = title ? `${title} - 拾光集市` : '拾光集市'
  // 商品列表页由 keep-alive 自己恢复滚动位置，其余页面统一回到顶部
  if (to.name !== 'ItemList') window.scrollTo({ top: 0 })
})

export default router
