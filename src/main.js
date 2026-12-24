import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus, { ElMessage } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import '@/assets/styles/theme.scss'
import '@/assets/styles/global.scss'

import App from './App.vue'
import router from './router'
import { permission } from '@/directives/permission'
import { setUnauthorizedHandler } from '@/api/request'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(ElementPlus, { locale: zhCn })

Object.entries(ElementPlusIconsVue).forEach(([name, component]) => {
  app.component(name, component)
})
app.directive('permission', permission)

useAppStore(pinia).initFromStorage()

// 401 统一处理：清用户态并回登录页，回调里拿 router/store 避免循环依赖
setUnauthorizedHandler(async (message) => {
  const userStore = useUserStore(pinia)
  const current = router.currentRoute.value
  await userStore.logout()
  ElMessage.error(message)
  if (current.path !== '/login') {
    router.replace({ path: '/login', query: { expired: 1, redirect: current.fullPath } })
  }
})

let lastGlobalErrorAt = 0
function notifyGlobalError() {
  const now = Date.now()
  if (now - lastGlobalErrorAt < 1500) return
  lastGlobalErrorAt = now
  ElMessage.error('操作出现异常，请稍后重试')
}

app.config.errorHandler = (err) => {
  if (import.meta.env.DEV) console.error(err)
  notifyGlobalError()
}
window.addEventListener('error', (event) => {
  // 图片等资源加载失败不弹全局提示，避免误报
  if (event?.target && event.target !== window) return
  // 图表容器尺寸变化时浏览器会抛出该良性提示，不应打扰用户
  if (String(event?.message || '').includes('ResizeObserver loop')) return
  if (import.meta.env.DEV) console.error(event.error || event.message)
  notifyGlobalError()
})
window.addEventListener('unhandledrejection', (event) => {
  if (import.meta.env.DEV) console.error(event.reason)
  notifyGlobalError()
})

app.use(router)
app.mount('#app')
