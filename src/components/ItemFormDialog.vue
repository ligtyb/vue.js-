<template>
  <el-dialog
    :model-value="modelValue"
    title="发布闲置"
    width="720px"
    class="item-form-dialog"
    :close-on-click-modal="false"
    destroy-on-close
    @update:model-value="handleVisibleChange"
  >
    <ItemForm
      v-if="modelValue"
      ref="formRef"
      :initial-value="initialValue"
      :categories="categories"
    />
    <template #footer>
      <el-button :disabled="submitting" @click="close">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">发布</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import ItemForm from './ItemForm.vue'
import { useItemStore } from '@/stores/item'
import { useUserStore } from '@/stores/user'

defineProps({
  modelValue: { type: Boolean, default: false },
  categories: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue', 'success'])

const itemStore = useItemStore()
const userStore = useUserStore()
const formRef = ref()
const submitting = ref(false)

const initialValue = computed(() => ({
  contactPhone: userStore.profile?.phone || ''
}))

function handleVisibleChange(value) {
  emit('update:modelValue', value)
}

function close() {
  if (submitting.value) return
  emit('update:modelValue', false)
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) {
    ElMessage.warning('请检查表单中标红的填写项')
    return
  }
  submitting.value = true
  try {
    const created = await itemStore.createItem(formRef.value.getValues())
    ElMessage.success('商品发布成功')
    emit('update:modelValue', false)
    emit('success', created)
  } catch {
    // 错误提示已由请求拦截器统一弹出，弹窗保持打开方便修改
  } finally {
    submitting.value = false
  }
}
</script>
