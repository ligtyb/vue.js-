<template>
  <el-tag :type="meta.type" effect="light" size="small" round>{{ meta.label }}</el-tag>
</template>

<script setup>
import { computed } from 'vue'
import { CONDITION_META, ITEM_STATUS_META, ORDER_STATUS_META } from '@/utils/format'

const props = defineProps({
  type: { type: String, default: 'itemStatus' },
  value: { type: String, default: '' }
})

const SOURCES = {
  itemStatus: ITEM_STATUS_META,
  condition: CONDITION_META,
  orderStatus: ORDER_STATUS_META
}

const meta = computed(
  () => SOURCES[props.type]?.[props.value] || { label: props.value || '-', type: 'info' }
)
</script>
