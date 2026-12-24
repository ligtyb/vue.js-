<template>
  <div class="page user-list-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">用户管理</h2>
        <p class="page-subtitle">停用后该账号无法登录，管理员不能停用自己</p>
      </div>
    </div>

    <section class="panel list-panel">
      <SearchBar
        v-model="query.keyword"
        :loading="loading"
        placeholder="搜索用户名、昵称或学院"
        @search="handleSearch"
        @reset="handleReset"
      />

      <el-table v-loading="loading" :data="list" row-key="id">
        <el-table-column label="用户名" prop="username" width="120" />
        <el-table-column label="昵称" prop="nickname" width="120" />
        <el-table-column label="学院" prop="college" min-width="150" />
        <el-table-column label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'danger' : 'info'" effect="light" size="small" round>
              {{ ROLE_LABELS[row.role] || row.role }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="手机号" prop="phone" width="130" />
        <el-table-column label="注册时间" width="150">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'" effect="light" size="small" round>
              {{ USER_STATUS_LABELS[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-tooltip
              :disabled="row.id !== userStore.currentUserId"
              content="不能停用自己的账号"
              placement="top"
            >
              <span>
                <el-button
                  link
                  :type="row.status === 'active' ? 'danger' : 'success'"
                  :disabled="row.id === userStore.currentUserId"
                  @click="handleToggle(row)"
                >
                  {{ row.status === 'active' ? '停用' : '启用' }}
                </el-button>
              </span>
            </el-tooltip>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="没有找到匹配的用户" :image-size="80" />
        </template>
      </el-table>

      <PaginationBar
        v-model:page="query.page"
        v-model:page-size="query.pageSize"
        :total="total"
        @change="fetchUsers"
      />
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SearchBar from '@/components/SearchBar.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import { getUsers, updateUserStatus } from '@/api/user'
import { useUserStore } from '@/stores/user'
import {
  ROLE_LABELS,
  USER_STATUS_LABELS,
  formatDateTime
} from '@/utils/format'

defineOptions({ name: 'UserList' })

const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({ keyword: '', page: 1, pageSize: 10 })
let requestSeq = 0

async function fetchUsers() {
  const seq = ++requestSeq
  loading.value = true
  try {
    const data = await getUsers({ ...query })
    if (seq !== requestSeq) return
    const maxPage = Math.max(1, Math.ceil(data.total / query.pageSize))
    if (query.page > maxPage) {
      query.page = maxPage
      await fetchUsers()
      return
    }
    list.value = data.list
    total.value = data.total
  } catch {
    // 拦截器已提示
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchUsers()
}

function handleReset() {
  query.keyword = ''
  query.page = 1
  fetchUsers()
}

async function handleToggle(row) {
  const nextStatus = row.status === 'active' ? 'disabled' : 'active'
  const label = nextStatus === 'disabled' ? '停用' : '启用'
  try {
    await ElMessageBox.confirm(
      nextStatus === 'disabled'
        ? `停用后「${row.nickname}」将无法登录，确定继续吗？`
        : `确定重新启用「${row.nickname}」的账号吗？`,
      `${label}账号`,
      {
        type: 'warning',
        confirmButtonText: label,
        cancelButtonText: '取消'
      }
    )
  } catch {
    return
  }
  try {
    await updateUserStatus(row.id, nextStatus)
    ElMessage.success(`已${label}「${row.nickname}」`)
    await fetchUsers()
  } catch {
    // 拦截器已提示
  }
}

onMounted(fetchUsers)
</script>

<style scoped>
.list-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
</style>
