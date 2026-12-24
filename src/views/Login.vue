<template>
  <div class="login-page">
    <div class="login-shell">
      <section class="login-hero">
        <div class="hero-badge">校园闲置交易</div>
        <h1>拾光集市</h1>
        <p class="hero-desc">把毕业季带不走的，交给下一个需要的人。</p>
        <ul class="hero-list">
          <li>发布闲置 · 分类检索 · 下单锁货</li>
          <li>当面交易 · 留言问价 · 收藏对比</li>
          <li>管理员统一上下架，处理异常订单</li>
        </ul>
      </section>

      <section class="login-card">
        <h2>登录</h2>
        <p class="login-sub">使用校园账号进入后台</p>
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="form.username"
              size="large"
              clearable
              placeholder="请输入用户名"
              :prefix-icon="User"
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              size="large"
              type="password"
              show-password
              placeholder="请输入密码"
              :prefix-icon="Lock"
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <el-button
            class="login-btn"
            type="primary"
            size="large"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form>

        <div class="demo-tip">
          <div class="demo-title">演示账号（点击填充）</div>
          <button type="button" class="demo-account" @click="fillAccount('admin', 'Admin@2026')">
            管理员 admin / Admin@2026
          </button>
          <button type="button" class="demo-account" @click="fillAccount('linxia', 'Vue@2026')">
            学生 linxia / Vue@2026
          </button>
          <div class="demo-note">另有 chenmo、zhaoyue 可登录；wuhao 默认停用，用于演示启停用</div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Lock, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { usernameRule, passwordRule } from '@/utils/validate'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules = {
  username: [usernameRule()],
  password: [passwordRule()]
}

function resolveRedirect() {
  const value = route.query.redirect
  const target = Array.isArray(value) ? value[0] : value
  if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')) {
    return target
  }
  return '/dashboard'
}

function fillAccount(username, password) {
  form.username = username
  form.password = password
  formRef.value?.clearValidate()
}

async function handleLogin() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  loading.value = true
  try {
    await userStore.login({ username: form.username.trim(), password: form.password })
    ElMessage.success(`欢迎回来，${userStore.nickname}`)
    router.replace(resolveRedirect())
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 32px 20px;
  background:
    radial-gradient(circle at 12% 18%, rgba(64, 158, 255, 0.16), transparent 42%),
    radial-gradient(circle at 88% 82%, rgba(54, 207, 201, 0.16), transparent 40%),
    var(--app-bg);
}

.login-shell {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  width: min(920px, 100%);
  overflow: hidden;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: 18px;
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.12);
}

.login-hero {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px 44px;
  color: #fff;
  background: linear-gradient(150deg, #2f6fed 0%, #409eff 48%, #36cfc9 100%);
}

.hero-badge {
  align-self: flex-start;
  padding: 4px 10px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 999px;
}

.login-hero h1 {
  margin-top: 18px;
  font-size: 32px;
  letter-spacing: 2px;
}

.hero-desc {
  margin-top: 10px;
  font-size: 14px;
  line-height: 1.7;
  opacity: 0.92;
}

.hero-list {
  padding-left: 18px;
  margin: 26px 0 0;
  font-size: 13px;
  line-height: 2;
  opacity: 0.9;
}

.login-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 44px 40px;
}

.login-card h2 {
  font-size: 22px;
  color: var(--app-text);
}

.login-sub {
  margin-top: 6px;
  margin-bottom: 22px;
  font-size: 13px;
  color: var(--app-text-secondary);
}

.login-btn {
  width: 100%;
  margin-top: 6px;
}

.demo-tip {
  padding-top: 18px;
  margin-top: 22px;
  border-top: 1px dashed var(--app-border);
}

.demo-title {
  margin-bottom: 8px;
  font-size: 12px;
  color: var(--app-text-secondary);
}

.demo-account {
  display: block;
  width: 100%;
  padding: 8px 10px;
  margin-bottom: 6px;
  font-size: 12px;
  color: var(--app-text);
  text-align: left;
  cursor: pointer;
  background: var(--app-panel-muted);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  transition: border-color 0.15s ease;
}

.demo-account:hover {
  border-color: var(--app-primary);
}

.demo-note {
  margin-top: 6px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--app-text-muted);
}

@media (max-width: 820px) {
  .login-shell {
    grid-template-columns: 1fr;
  }

  .login-hero {
    display: none;
  }
}
</style>
