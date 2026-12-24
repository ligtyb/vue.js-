<template>
  <div class="stat-card" :class="{ 'is-clickable': clickable }" @click="handleClick">
    <div class="stat-icon" :style="{ color, background: `${color}1f` }">
      <el-icon :size="22"><component :is="icon" /></el-icon>
    </div>
    <div class="stat-body">
      <div class="stat-label">{{ title }}</div>
      <div class="stat-value">{{ value }}</div>
      <div v-if="$slots.default || hint" class="stat-hint">
        <slot>{{ hint }}</slot>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: { type: String, default: '' },
  value: { type: [String, Number], default: '-' },
  icon: { type: String, default: 'DataLine' },
  hint: { type: String, default: '' },
  color: { type: String, default: '#409eff' },
  clickable: { type: Boolean, default: false }
})
const emit = defineEmits(['click'])

function handleClick() {
  if (props.clickable) emit('click')
}
</script>

<style scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
  transition:
    transform 0.18s ease,
    border-color 0.18s ease;
}

.stat-card.is-clickable {
  cursor: pointer;
}

.stat-card.is-clickable:hover {
  transform: translateY(-2px);
  border-color: var(--app-primary);
}

.stat-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
}

.stat-body {
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: var(--app-text-secondary);
}

.stat-value {
  margin-top: 2px;
  font-size: 24px;
  font-weight: 600;
  color: var(--app-text);
  line-height: 1.2;
}

.stat-hint {
  margin-top: 2px;
  font-size: 12px;
  color: var(--app-text-muted);
}
</style>
