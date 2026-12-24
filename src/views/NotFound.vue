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
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at 78% 18%, rgba(79, 110, 247, 0.16), transparent 42%),
    radial-gradient(circle at 18% 82%, rgba(34, 193, 195, 0.14), transparent 42%),
    var(--app-bg);
}

.not-found::before {
  position: absolute;
  width: 480px;
  height: 480px;
  content: '';
  background: radial-gradient(circle, rgba(79, 110, 247, 0.12), transparent 68%);
  border-radius: 50%;
}

.not-found-card {
  position: relative;
  z-index: 1;
  width: min(460px, 100%);
  padding: 44px 36px;
  text-align: center;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(30, 41, 59, 0.14);
}

.code {
  font-size: 72px;
  font-weight: 800;
  line-height: 1;
  color: var(--app-primary);
  background: linear-gradient(120deg, var(--app-primary), var(--app-accent));
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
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
