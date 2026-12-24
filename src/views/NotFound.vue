<template>
  <div class="not-found">
    <div class="not-found-card">
      <div class="code">404</div>
      <h1>页面走丢了</h1>
      <p>这个地址没有对应的页面，可能已经被删除或链接写错了。</p>
      <div class="actions">
        <el-button type="primary" @click="router.push('/dashboard')">返回首页</el-button>
        <el-button @click="router.back()">返回上一页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background: var(--app-bg);
}

.not-found-card {
  width: min(460px, 100%);
  padding: 44px 36px;
  text-align: center;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: 18px;
  box-shadow: var(--app-shadow);
}

.code {
  font-size: 72px;
  font-weight: 800;
  line-height: 1;
  color: var(--app-primary);
  letter-spacing: 6px;
}

.not-found-card h1 {
  margin-top: 14px;
  font-size: 20px;
  color: var(--app-text);
}

.not-found-card p {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--app-text-secondary);
}

.actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}
</style>
