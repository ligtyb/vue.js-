<template>
  <section class="panel">
    <div class="section-head">
      <h3 class="section-title">
        留言
        <span class="section-count">{{ messageStore.count }}</span>
      </h3>
      <el-button link type="primary" :loading="messageStore.loading" @click="loadMessages">
        刷新
      </el-button>
    </div>
    <div v-loading="messageStore.loading" class="message-list">
      <el-empty
        v-if="!messageStore.loading && !messageStore.list.length"
        description="还没有留言，来问第一个问题吧"
        :image-size="64"
      />
      <div v-for="message in messageStore.list" :key="message.id" class="message-item">
        <el-avatar :size="28" class="message-avatar">
          {{ message.authorName.slice(0, 1) }}
        </el-avatar>
        <div class="message-body">
          <div class="message-head">
            <span class="message-author">{{ message.authorName }}</span>
            <span class="message-time">{{ fromNow(message.createdAt) }}</span>
          </div>
          <p class="message-content">{{ message.content }}</p>
        </div>
      </div>
    </div>
    <el-form ref="formRef" :model="form" :rules="rules" class="message-form">
      <el-form-item prop="content">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="2"
          maxlength="100"
          show-word-limit
          placeholder="想问点什么？1—100 字"
        />
      </el-form-item>
      <div class="message-actions">
        <span class="muted">登录用户可留言</span>
        <el-button
          type="primary"
          :loading="messageStore.submitting"
          @click="handleAddMessage"
        >
          发表留言
        </el-button>
      </div>
    </el-form>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useMessageStore } from '@/stores/message'
import { fromNow } from '@/utils/format'
import { messageRule } from '@/utils/validate'

const props = defineProps({
  itemId: { type: String, required: true }
})

const messageStore = useMessageStore()
const formRef = ref()
const form = reactive({ content: '' })
const rules = { content: [messageRule()] }

async function loadMessages() {
  if (!props.itemId) return
  await messageStore.fetchMessages(props.itemId)
}

async function handleAddMessage() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  try {
    await messageStore.addMessage(props.itemId, form.content.trim())
    form.content = ''
    formRef.value.clearValidate()
    ElMessage.success('留言已发送')
  } catch {
    // 拦截器已提示
  }
}

onMounted(loadMessages)
</script>

<style scoped>
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--app-text);
}

.section-count {
  padding: 0 8px;
  font-size: 12px;
  font-weight: 400;
  color: var(--app-text-secondary);
  background: var(--app-panel-muted);
  border-radius: 999px;
}

.message-list {
  min-height: 60px;
}

.message-item {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--app-border);
}

.message-avatar {
  flex: none;
  font-size: 12px;
  color: #fff;
  background: var(--app-primary);
}

.message-body {
  flex: 1;
  min-width: 0;
}

.message-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.message-author {
  font-size: 13px;
  font-weight: 600;
  color: var(--app-text);
}

.message-time {
  font-size: 12px;
  color: var(--app-text-muted);
}

.message-content {
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--app-text-secondary);
  white-space: pre-wrap;
  word-break: break-word;
}

.message-form {
  margin-top: 14px;
}

.message-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
