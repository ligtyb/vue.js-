<template>
  <el-form
    ref="formRef"
    class="item-form"
    :model="form"
    :rules="rules"
    label-width="92px"
    @validate="handleValidate"
  >
    <el-row :gutter="16">
      <el-col :span="12">
        <el-form-item label="商品标题" prop="title">
          <el-input
            v-model="form.title"
            maxlength="30"
            show-word-limit
            placeholder="例如：九成新 iPad Air 5 64G"
          />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="商品分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类" class="full-width">
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="成色" prop="condition">
          <el-select v-model="form.condition" placeholder="请选择成色" class="full-width">
            <el-option
              v-for="option in CONDITION_OPTIONS"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="售价" prop="price">
          <el-input-number
            v-model="form.price"
            class="full-width"
            :min="0.01"
            :max="99999"
            :precision="2"
            :step="1"
            :value-on-clear="null"
            controls-position="right"
            placeholder="0.00"
          />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="原价" prop="originalPrice">
          <el-input-number
            v-model="form.originalPrice"
            class="full-width"
            :min="0.01"
            :max="99999"
            :precision="2"
            :step="1"
            :value-on-clear="null"
            controls-position="right"
            placeholder="选填，须不低于售价"
          />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="form.contactPhone" maxlength="11" placeholder="11 位手机号" />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="交易地点" prop="tradePlace">
          <el-input
            v-model="form.tradePlace"
            maxlength="30"
            placeholder="例如：东区食堂门口"
          />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            maxlength="500"
            show-word-limit
            placeholder="写清使用时长、成色瑕疵、配件等，10—500 字"
          />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="封面" prop="cover">
          <CoverPicker v-model="form.cover" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup>
import { nextTick, reactive, ref, watch } from 'vue'
import CoverPicker from './CoverPicker.vue'
import {
  selectRule,
  textLengthRule,
  phoneRule,
  priceRule,
  originalPriceRule,
  coverRule
} from '@/utils/validate'
import { CONDITION_OPTIONS } from '@/utils/format'

const props = defineProps({
  initialValue: { type: Object, default: () => ({}) },
  categories: { type: Array, default: () => [] }
})

const EMPTY_FORM = {
  title: '',
  categoryId: '',
  price: null,
  originalPrice: null,
  condition: 'good',
  description: '',
  contactPhone: '',
  tradePlace: '',
  cover: ''
}

function pickEditable(source = {}) {
  return {
    title: source.title ?? '',
    categoryId: source.categoryId ?? '',
    price: source.price ?? null,
    originalPrice: source.originalPrice ?? null,
    condition: source.condition ?? 'good',
    description: source.description ?? '',
    contactPhone: source.contactPhone ?? '',
    tradePlace: source.tradePlace ?? '',
    cover: source.cover ?? ''
  }
}

const formRef = ref()
const form = reactive({ ...EMPTY_FORM, ...pickEditable(props.initialValue) })
const errorProps = ref(new Set())

const rules = {
  title: [textLengthRule(2, 30, '标题需 2—30 个字（去空格后）')],
  categoryId: [selectRule('请选择商品分类')],
  condition: [selectRule('请选择成色')],
  price: [priceRule()],
  originalPrice: [originalPriceRule(() => form.price)],
  contactPhone: [phoneRule()],
  tradePlace: [textLengthRule(2, 30, '交易地点需 2—30 个字')],
  description: [textLengthRule(10, 500, '商品描述需 10—500 个字')],
  cover: [coverRule()]
}

// 记录当前处于错误态的字段，输入时只重校验这些字段，避免每个字都全表单闪红
function handleValidate(prop, isValid) {
  if (!prop) return
  const next = new Set(errorProps.value)
  if (isValid) next.delete(prop)
  else next.add(prop)
  errorProps.value = next
}

watch(
  form,
  () => {
    if (!errorProps.value.size) return
    const propsToCheck = [...errorProps.value]
    nextTick(() => {
      propsToCheck.forEach((prop) => {
        formRef.value?.validateField(prop).catch(() => {})
      })
    })
  },
  { deep: true }
)

// 售价和原价是交叉字段：改售价后原价的“不能低于售价”提示要跟着更新
watch(
  () => form.price,
  () => {
    const original = form.originalPrice
    if (original !== null && original !== undefined && original !== '') {
      nextTick(() => formRef.value?.validateField('originalPrice').catch(() => {}))
    }
  }
)

async function validate() {
  if (!formRef.value) return false
  try {
    await formRef.value.validate()
    return true
  } catch (fields) {
    const first = fields && typeof fields === 'object' ? Object.keys(fields)[0] : ''
    if (first) nextTick(() => formRef.value?.scrollToField(first))
    return false
  }
}

function getValues() {
  const blank = (value) => value === null || value === undefined || value === ''
  return {
    title: form.title.trim(),
    categoryId: form.categoryId,
    price: blank(form.price) ? null : Number(form.price),
    originalPrice: blank(form.originalPrice) ? null : Number(form.originalPrice),
    condition: form.condition,
    description: form.description.trim(),
    contactPhone: form.contactPhone.trim(),
    tradePlace: form.tradePlace.trim(),
    cover: form.cover.trim()
  }
}

defineExpose({ validate, getValues })
</script>

<style scoped>
.item-form {
  padding-top: 4px;
}

.full-width {
  width: 100%;
}

:deep(.el-form-item) {
  margin-bottom: 18px;
}
</style>
