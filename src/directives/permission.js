import { useUserStore } from '@/stores/user'

/** 角色级按钮权限：v-permission="['admin']"；不满足直接从 DOM 移除 */
export const permission = {
  mounted(el, binding) {
    const required = Array.isArray(binding.value) ? binding.value : [binding.value]
    const userStore = useUserStore()
    const allowed = required.some((role) => userStore.roles.includes(role))
    if (!allowed) {
      el.parentNode?.removeChild(el)
    }
  }
}
