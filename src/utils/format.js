const pad = (n) => String(n).padStart(2, '0')

export function formatDateTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function fromNow(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  const diff = Date.now() - date.getTime()
  if (diff < 60 * 1000) return '刚刚'
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / 3600000)} 小时前`
  if (diff < 30 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / 86400000)} 天前`
  return formatDate(value)
}

export function formatPrice(value) {
  const price = Number(value)
  if (!Number.isFinite(price)) return '-'
  return `¥${price.toFixed(2)}`
}

export const CONDITION_META = {
  new: { label: '全新', type: 'success' },
  likeNew: { label: '九成新', type: 'primary' },
  good: { label: '八成新', type: 'info' },
  fair: { label: '七成新及以下', type: 'warning' }
}

export const ITEM_STATUS_META = {
  onSale: { label: '在售', type: 'success' },
  reserved: { label: '已预订', type: 'warning' },
  sold: { label: '已售出', type: 'info' },
  offShelf: { label: '已下架', type: 'danger' }
}

export const ORDER_STATUS_META = {
  pending: { label: '待确认', type: 'warning' },
  trading: { label: '交易中', type: 'primary' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'info' }
}

export const TRADE_TYPE_LABELS = {
  face: '当面交易',
  express: '邮寄',
  pickup: '自提'
}

export const ROLE_LABELS = {
  admin: '管理员',
  student: '学生'
}

export const USER_STATUS_LABELS = {
  active: '正常',
  disabled: '已停用'
}

export const CONDITION_OPTIONS = Object.entries(CONDITION_META).map(([value, meta]) => ({
  value,
  label: meta.label
}))
