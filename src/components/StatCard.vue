<template>
  <div
    class="stat-card"
    :class="{ 'is-clickable': clickable }"
    :style="{ '--stat-color': color }"
    @click="handleClick"
  >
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
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 22px;
  overflow: hidden;
  background: var(--app-panel);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.stat-card::after {
  position: absolute;
  top: -48px;
  right: -38px;
  width: 160px;
  height: 160px;
  pointer-events: none;
  content: '';
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--stat-color) 22%, transparent),
    transparent 70%
  );
  border-radius: 50%;
  opacity: 0.75;
}

.stat-card.is-clickable {
  cursor: pointer;
}

.stat-card.is-clickable:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--stat-color) 42%, var(--app-border));
  box-shadow: var(--app-shadow-hover);
}

.stat-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  z-index: 1;
  width: 52px;
  height: 52px;
  border-radius: 15px;
  box-shadow: 0 8px 18px color-mix(in srgb, var(--stat-color) 22%, transparent);
}

.stat-body {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: var(--app-text-secondary);
}

.stat-value {
  margin-top: 2px;
  font-size: 27px;
  font-weight: 700;
  color: var(--app-text);
  line-height: 1.2;
}

.stat-hint {
  margin-top: 2px;
  font-size: 12px;
  color: var(--app-text-muted);
}
</style>
