<template>
  <div class="page item-edit-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">编辑商品</h2>
        <p class="page-subtitle">商品编号 {{ route.params.id }}，保存后列表、详情与统计会同步更新</p>
      </div>
      <el-button @click="goBack">返回列表</el-button>
    </div>

    <section class="panel">
      <div v-if="loading" class="edit-loading">
        <el-skeleton :rows="8" animated />
      </div>
      <template v-else-if="formData">
        <ItemForm ref="formRef" :initial-value="formData" :categories="itemStore.categories" />
        <div class="form-actions">
          <el-button :disabled="saving" @click="goBack">取消</el-button>
          <el-button type="primary" :loading="saving" @click="handleSave">保存修改</el-button>
        </div>
      </template>
      <el-empty v-else description="商品不存在或不可编辑">
        <el-button type="primary" @click="router.replace('/items')">返回商品列表</el-button>
      </el-empty>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ItemForm from '@/components/ItemForm.vue'
import { useItemStore } from '@/stores/item'
import { useUserStore } from '@/stores/user'

defineOptions({ name: 'ItemEdit' })

const route = useRoute()
const router = useRouter()
const itemStore = useItemStore()
const userStore = useUserStore()

const loading = ref(true)
const saving = ref(false)
const formData = ref(null)
const formRef = ref()

function goBack() {
  router.push('/items')
}

onMounted(async () => {
  loading.value = true
  try {
    // 编辑回显不传 countView，避免刷新页面把浏览量刷高
    await itemStore.fetchDetail(route.params.id, false)
    if (!itemStore.categories.length) {
      await itemStore.fetchCategories().catch(() => {})
    }
    const detail = itemStore.detail
    if (!detail) {
      router.replace('/items')
      return
    }
    if (!userStore.isAdmin && detail.sellerId !== userStore.currentUserId) {
      ElMessage.error('无权编辑他人发布的商品')
      router.replace('/items')
      return
    }
    if (detail.status === 'sold') {
      ElMessage.warning('已售出商品不可编辑')
      router.replace(`/items/${detail.id}`)
      return
    }
    formData.value = {
      title: detail.title,
      categoryId: detail.categoryId,
      price: detail.price,
      originalPrice: detail.originalPrice,
      condition: detail.condition,
      description: detail.description,
      contactPhone: detail.contactPhone,
      tradePlace: detail.tradePlace,
      cover: detail.cover
    }
  } catch {
    router.replace('/items')
  } finally {
    loading.value = false
  }
})

async function handleSave() {
  if (!formRef.value || !formData.value) return
  const valid = await formRef.value.validate()
  if (!valid) {
    ElMessage.warning('请检查表单中标红的填写项')
    return
  }
  saving.value = true
  try {
    await itemStore.updateItem(route.params.id, formRef.value.getValues())
    ElMessage.success('商品信息已更新')
    router.push(`/items/${route.params.id}`)
  } catch {
    // 拦截器已提示，停留在编辑页方便修改
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.edit-loading {
  padding: 8px 4px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 18px;
  margin-top: 4px;
  border-top: 1px solid var(--app-border);
}
</style>
