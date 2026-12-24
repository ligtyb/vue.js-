<template>
  <div class="search-bar">
    <div class="search-main">
      <el-input
        v-model="localKeyword"
        class="search-input"
        clearable
        :disabled="loading"
        :prefix-icon="Search"
        :placeholder="placeholder"
        @input="handleInput"
        @keyup.enter="handleSearch"
      />
      <el-button type="primary" :icon="Search" :loading="loading" @click="handleSearch">
        搜索
      </el-button>
      <el-button :icon="RefreshLeft" @click="handleReset">重置</el-button>
    </div>
    <div v-if="$slots.default" class="search-filters">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { Search, RefreshLeft } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  placeholder: { type: String, default: '输入关键词搜索' }
})
const emit = defineEmits(['update:modelValue', 'search', 'reset'])

const localKeyword = ref(props.modelValue)
let timer = null

watch(
  () => props.modelValue,
  (value) => {
    if (value !== localKeyword.value) localKeyword.value = value
  }
)

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

// 输入防抖 300ms，避免每敲一个字都打一次接口
function handleInput(value) {
  localKeyword.value = value
  emit('update:modelValue', value)
  clearTimer()
  timer = setTimeout(() => emit('search', value), 300)
}

function handleSearch() {
  clearTimer()
  emit('update:modelValue', localKeyword.value)
  emit('search', localKeyword.value)
}

function handleReset() {
  clearTimer()
  localKeyword.value = ''
  emit('update:modelValue', '')
  emit('reset')
}

onBeforeUnmount(clearTimer)
</script>

<style scoped>
.search-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.search-main {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-input {
  width: 240px;
}

.search-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
</style>
