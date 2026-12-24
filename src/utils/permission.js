/**
 * 行级资源权限（是否本人或管理员）。纯函数，方便组件与测试复用。
 * user 只需要具备 isAdmin / currentUserId 两个字段（Pinia getter 可直接传入）。
 */
export function canManageItem(item, user) {
  if (!item || !user) return false
  if (item.status === 'sold') return false
  return Boolean(user.isAdmin) || item.sellerId === user.currentUserId
}

export function editDisabledReason(item, user) {
  if (!item) return '商品不存在'
  if (item.status === 'sold') return '已售出商品不可编辑'
  if (!user.isAdmin && item.sellerId !== user.currentUserId) return '只能编辑自己发布的商品'
  return ''
}

export function shelfDisabledReason(item, user) {
  if (!item) return '商品不存在'
  if (item.status === 'sold') return '已售出商品不可上下架'
  if (!user.isAdmin && item.sellerId !== user.currentUserId) return '只能操作自己发布的商品'
  if (item.status === 'reserved') return '有进行中的订单，请先处理订单'
  return ''
}

export function deleteDisabledReason(item, user) {
  if (!item) return '商品不存在'
  if (item.status === 'sold') return '已售出商品不可删除'
  if (!user.isAdmin && item.sellerId !== user.currentUserId) return '只能删除自己发布的商品'
  if (item.status === 'reserved') return '有进行中的订单，请先取消或完成订单'
  return ''
}

export function canSelectItem(item, user) {
  if (!canManageItem(item, user)) return false
  return item.status === 'onSale' || item.status === 'offShelf'
}
