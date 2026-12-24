<template>
  <div class="cover-picker">
    <div class="cover-grid">
      <button
        v-for="preset in COVER_PRESETS"
        :key="preset.key"
        type="button"
        class="cover-item"
        :class="{ 'is-active': modelValue === preset.url }"
        :title="preset.label"
        @click="handleSelect(preset.url)"
      >
        <img :src="preset.url" :alt="preset.label" />
        <span class="cover-label">{{ preset.label }}</span>
      </button>
    </div>
    <div class="cover-url">
      <el-input
        :model-value="customUrl"
        maxlength="300"
        clearable
        placeholder="或粘贴 https 图片链接（可选）"
        @update:model-value="handleUrlInput"
      />
      <div class="cover-tip">留空使用默认占位图；不使用 base64，避免撑爆本地存储</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { COVER_PRESETS } from '@/utils/covers'

const props = defineProps({
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

const customUrl = computed(() =>
  props.modelValue.startsWith('/covers/') ? '' : props.modelValue || ''
)

function handleSelect(url) {
  emit('update:modelValue', url)
}

function handleUrlInput(value) {
  emit('update:modelValue', String(value ?? '').trim())
}
</script>

<style scoped>
.cover-picker {
  width: 100%;
}

.cover-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

.cover-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px;
  overflow: hidden;
  background: var(--app-panel-muted);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease;
}

.cover-item:hover {
  transform: translateY(-1px);
  border-color: var(--app-primary);
}

.cover-item.is-active {
  border-color: var(--app-primary);
  box-shadow: 0 0 0 2px var(--app-primary-soft);
}

.cover-item img {
  display: block;
  width: 100%;
  height: 44px;
  object-fit: cover;
  border-radius: 5px;
}

.cover-label {
  overflow: hidden;
  font-size: 11px;
  line-height: 1.2;
  color: var(--app-text-secondary);
  text-align: left;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.cover-url {
  margin-top: 8px;
}

.cover-tip {
  margin-top: 4px;
  font-size: 12px;
  color: var(--app-text-muted);
}
</style>
