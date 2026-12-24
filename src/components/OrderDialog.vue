<template>
  <el-dialog
    :model-value="modelValue"
    title="确认下单"
    width="480px"
    :close-on-click-modal="false"
    @update:model-value="handleVisibleChange"
  >
    <div v-if="item" class="order-summary">
      <el-image class="order-cover" :src="item.cover || '/covers/other-1.svg'" fit="cover" />
      <div>
        <div class="order-title">{{ item.title }}</div>
        <div class="order-price">{{ formatPrice(item.price) }}</div>
      </div>
    </div>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="88px" class="order-form">
      <el-form-item label="交易方式" prop="tradeType">
        <el-radio-group v-model="form.tradeType">
          <el-radio-button value="face">当面交易</el-radio-button>
          <el-radio-button value="pickup">自提</el-radio-button>
          <el-radio-button value="express">邮寄</el-radio-button>
        </el-radio-group>
        <div v-if="form.tradeType === 'express'" class="form-tip">
          邮寄费用由买卖双方线下协商
        </div>
      </el-form-item>
      <el-form-item label="联系电话" prop="contactPhone">
        <el-input v-model="form.contactPhone" maxlength="11" placeholder="11 位手机号" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          maxlength="100"
          show-word-limit
          placeholder="选填，例如看货时间"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="ordering" @click="handleVisibleChange(false)">取消</el-button>
      <el-button type="primary" :loading="ordering" @click="submitOrder">确认下单</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useOrderStore } from '@/stores/order'
import { useUserStore } from '@/stores/user'
import { formatPrice } from '@/utils/format'
import { phoneRule, remarkRule } from '@/utils/validate'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  item: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'success'])

const orderStore = useOrderStore()
const userStore = useUserStore()
const formRef = ref()
const ordering = ref(false)
const form = reactive({ tradeType: 'face', contactPhone: '', remark: '' })
const rules = {
  tradeType: [{ required: true, message: '请选择交易方式', trigger: 'change' }],
  contactPhone: [phoneRule()],
  remark: [remarkRule()]
}

function handleVisibleChange(value) {
  emit('update:modelValue', value)
}

// 每次打开都恢复默认值并预填当前用户手机号
watch(
  () => props.modelValue,
  (visible) => {
    if (!visible || !props.item) return
    form.tradeType = 'face'
    form.contactPhone = userStore.profile?.phone || ''
    form.remark = ''
    formRef.value?.clearValidate?.()
  }
)

async function submitOrder() {
  if (!formRef.value || !props.item) return
  try {
    await formRef.value.validate()
  } catch {
    ElMessage.warning('请检查订单表单的填写项')
    return
  }
  ordering.value = true
  try {
    await orderStore.createOrder({
      itemId: props.item.id,
      tradeType: form.tradeType,
      contactPhone: form.contactPhone.trim(),
      remark: form.remark.trim()
    })
    ElMessage.success('下单成功，商品已为您锁定')
    emit('update:modelValue', false)
    emit('success')
  } catch {
    // 拦截器已提示
  } finally {
    ordering.value = false
  }
}
</script>

<style scoped>
.order-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  margin-bottom: 16px;
  background: var(--app-panel-muted);
  border-radius: 10px;
}

.order-cover {
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 8px;
}

.order-title {
  font-size: 14px;
  color: var(--app-text);
}

.order-price {
  margin-top: 4px;
  font-size: 15px;
  font-weight: 600;
  color: var(--app-danger);
}

.form-tip {
  width: 100%;
  margin-top: 4px;
  font-size: 12px;
  color: var(--app-text-muted);
}
</style>
