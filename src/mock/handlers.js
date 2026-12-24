import { getDb, saveDb, resetDb, toSafeUser } from './db'
import {
  validateItemPayload,
  validateOrderPayload,
  validateMessageContent
} from '@/utils/validate'
import { ORDER_STATUS_META } from '@/utils/format'

const ok = (data) => ({ code: 200, message: 'ok', data })
const fail = (code, message) => ({ code, message, data: null })

const ACTIVE_ORDER_STATUSES = ['pending', 'trading']
const DAY = 24 * 60 * 60 * 1000

function nextId(prefix, list) {
  let max = 0
  for (const item of list) {
    const matched = String(item.id).match(/(\d+)$/)
    if (matched) max = Math.max(max, Number(matched[1]))
  }
  return `${prefix}${String(max + 1).padStart(4, '0')}`
}

function isMine(user, item) {
  return user.role === 'admin' || item.sellerId === user.id
}

function hasActiveOrder(db, itemId) {
  return db.orders.some(
    (order) => order.itemId === itemId && ACTIVE_ORDER_STATUSES.includes(order.status)
  )
}

function pickItemFields(body = {}) {
  const blank = (value) => value === '' || value === null || value === undefined
  return {
    title: String(body.title ?? '').trim(),
    categoryId: body.categoryId,
    price: blank(body.price) ? NaN : Number(body.price),
    originalPrice: blank(body.originalPrice) ? null : Number(body.originalPrice),
    condition: body.condition,
    description: String(body.description ?? '').trim(),
    contactPhone: String(body.contactPhone ?? '').trim(),
    tradePlace: String(body.tradePlace ?? '').trim(),
    cover: String(body.cover ?? '').trim()
  }
}

function idsFromQuery(rawIds) {
  if (!rawIds) return null
  if (Array.isArray(rawIds)) return rawIds.map(String)
  return String(rawIds)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
}

function toPositiveInt(value, fallback) {
  const num = Number.parseInt(value, 10)
  return Number.isFinite(num) && num > 0 ? num : fallback
}

/* ------------------------------ 认证 ------------------------------ */

export function login({ body }) {
  const db = getDb()
  const username = String(body?.username ?? '').trim()
  const password = String(body?.password ?? '')
  const user = db.users.find((item) => item.username === username)
  if (!user || user.password !== password) {
    return fail(4001, '用户名或密码错误')
  }
  if (user.status === 'disabled') {
    return fail(4003, '账号已被停用，请联系管理员')
  }
  return ok({
    token: `mock-token-${user.username}-${Date.now()}`,
    user: toSafeUser(user)
  })
}

export function profile({ user }) {
  return ok(toSafeUser(user))
}

/* ------------------------------ 分类 ------------------------------ */

export function listCategories() {
  return ok(getDb().categories.slice().sort((a, b) => a.sort - b.sort))
}

/* ------------------------------ 商品 ------------------------------ */

export function listItems({ query, user }) {
  const db = getDb()
  let list = db.items.slice()
  const keyword = String(query.keyword ?? '').trim().toLowerCase()

  if (keyword) {
    list = list.filter((item) =>
      [item.title, item.description, item.sellerName].some((field) =>
        String(field).toLowerCase().includes(keyword)
      )
    )
  }
  if (query.categoryId) list = list.filter((item) => item.categoryId === query.categoryId)
  if (query.status) list = list.filter((item) => item.status === query.status)
  if (query.condition) list = list.filter((item) => item.condition === query.condition)
  if (query.sellerId) list = list.filter((item) => item.sellerId === query.sellerId)
  if (query.onlyMine === true || query.onlyMine === 'true' || query.onlyMine === '1') {
    list = list.filter((item) => item.sellerId === user.id)
  }

  const ids = idsFromQuery(query.ids)
  if (ids) list = list.filter((item) => ids.includes(item.id))

  const sortBy = query.sortBy === 'price' ? 'price' : 'publishTime'
  const order = query.order === 'asc' ? 'asc' : 'desc'
  list.sort((a, b) => {
    if (sortBy === 'price') {
      return order === 'asc' ? a.price - b.price : b.price - a.price
    }
    const diff = new Date(a.publishTime).getTime() - new Date(b.publishTime).getTime()
    return order === 'asc' ? diff : -diff
  })

  const pageSize = Math.min(100, toPositiveInt(query.pageSize, 10))
  const page = toPositiveInt(query.page, 1)
  const total = list.length
  const start = (page - 1) * pageSize
  return ok({ list: list.slice(start, start + pageSize), total, page, pageSize })
}

export function getItemDetail({ params, query }) {
  const db = getDb()
  const item = db.items.find((it) => it.id === params.id)
  if (!item) return fail(4004, '商品不存在或已删除')
  const countView =
    query.countView === 1 || query.countView === '1' || query.countView === true
  if (countView) {
    item.views += 1
    saveDb()
  }
  return ok(item)
}

export function createItem({ body, user }) {
  const db = getDb()
  const payload = pickItemFields(body)
  const error = validateItemPayload(
    payload,
    db.categories.map((category) => category.id)
  )
  if (error) return fail(4002, error)

  const item = {
    id: nextId('SP', db.items),
    ...payload,
    sellerId: user.id,
    sellerName: user.nickname,
    status: 'onSale',
    publishTime: new Date().toISOString(),
    views: 0
  }
  db.items.push(item)
  saveDb()
  return ok(item)
}

export function updateItem({ params, body, user }) {
  const db = getDb()
  const item = db.items.find((it) => it.id === params.id)
  if (!item) return fail(4004, '商品不存在或已删除')
  if (!isMine(user, item)) return fail(4003, '无权限执行此操作')
  if (item.status === 'sold') return fail(4090, '已售出商品不可编辑')

  const payload = pickItemFields(body)
  const error = validateItemPayload(
    payload,
    db.categories.map((category) => category.id)
  )
  if (error) return fail(4002, error)

  Object.assign(item, payload)
  saveDb()
  return ok(item)
}

export function updateShelf({ params, body, user }) {
  const db = getDb()
  const item = db.items.find((it) => it.id === params.id)
  if (!item) return fail(4004, '商品不存在或已删除')
  if (!isMine(user, item)) return fail(4003, '无权限执行此操作')

  const action = body?.action
  if (action === 'offShelf') {
    if (item.status !== 'onSale') {
      return fail(4090, item.status === 'reserved' ? '该商品有进行中的订单，请先处理订单' : '只有「在售」商品可以下架')
    }
    item.status = 'offShelf'
  } else if (action === 'onShelf') {
    if (item.status !== 'offShelf') return fail(4090, '只有「已下架」商品可以重新上架')
    item.status = 'onSale'
  } else {
    return fail(4002, '未知的上下架操作')
  }
  saveDb()
  return ok(item)
}

export function deleteItem({ params, user }) {
  const db = getDb()
  const item = db.items.find((it) => it.id === params.id)
  if (!item) return fail(4004, '商品不存在或已删除')
  if (!isMine(user, item)) return fail(4003, '无权限执行此操作')
  if (item.status === 'sold') return fail(4090, '已售出商品不可删除')
  if (hasActiveOrder(db, item.id)) {
    return fail(4090, '该商品有进行中的订单，请先取消订单或完成交易')
  }

  db.items = db.items.filter((it) => it.id !== item.id)
  db.messages = db.messages.filter((message) => message.itemId !== item.id)
  saveDb()
  return ok({ id: item.id })
}

export function batchItems({ body, user }) {
  const db = getDb()
  const ids = Array.isArray(body?.ids) ? body.ids.map(String) : []
  const action = body?.action
  if (!ids.length) return fail(4002, '请先选择要操作的商品')
  if (!['offShelf', 'onShelf', 'delete'].includes(action)) {
    return fail(4002, '未知的批量操作')
  }

  let success = 0
  const skipped = []
  const toDelete = []
  const skip = (item, reason) => skipped.push({ id: item?.id ?? '', title: item?.title ?? '', reason })

  for (const id of ids) {
    const item = db.items.find((it) => it.id === id)
    if (!item) {
      skipped.push({ id, title: '', reason: '商品不存在' })
      continue
    }
    if (!isMine(user, item)) {
      skip(item, '只能操作自己发布的商品')
      continue
    }
    if (action === 'delete') {
      if (item.status === 'sold') {
        skip(item, '已售出商品不可删除')
      } else if (hasActiveOrder(db, item.id)) {
        skip(item, '有进行中的订单，请先取消或完成')
      } else {
        toDelete.push(item.id)
        success += 1
      }
    } else if (action === 'offShelf') {
      if (item.status !== 'onSale') {
        skip(item, item.status === 'reserved' ? '有进行中的订单' : '只有「在售」商品可以下架')
      } else {
        item.status = 'offShelf'
        success += 1
      }
    } else {
      if (item.status !== 'offShelf') {
        skip(item, '只有「已下架」商品可以重新上架')
      } else {
        item.status = 'onSale'
        success += 1
      }
    }
  }

  if (toDelete.length) {
    const deleteSet = new Set(toDelete)
    db.items = db.items.filter((it) => !deleteSet.has(it.id))
    db.messages = db.messages.filter((message) => !deleteSet.has(message.itemId))
  }

  saveDb()
  return ok({ success, skipped })
}

/* ------------------------------ 留言 ------------------------------ */

export function listMessages({ params }) {
  const db = getDb()
  const item = db.items.find((it) => it.id === params.id)
  if (!item) return fail(4004, '商品不存在或已删除')
  const list = db.messages
    .filter((message) => message.itemId === item.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return ok(list)
}

export function addMessage({ params, body, user }) {
  const db = getDb()
  const item = db.items.find((it) => it.id === params.id)
  if (!item) return fail(4004, '商品不存在或已删除')
  const content = String(body?.content ?? '').trim()
  const error = validateMessageContent(content)
  if (error) return fail(4002, error)

  const message = {
    id: nextId('MSG', db.messages),
    itemId: item.id,
    authorId: user.id,
    authorName: user.nickname,
    content,
    createdAt: new Date().toISOString()
  }
  db.messages.push(message)
  saveDb()
  return ok(message)
}

/* ------------------------------ 订单 ------------------------------ */

export function listOrders({ query, user }) {
  const db = getDb()
  let list = db.orders.slice()
  if (user.role !== 'admin') {
    list = list.filter((order) => order.buyerId === user.id || order.sellerId === user.id)
  }

  const keyword = String(query.keyword ?? '').trim().toLowerCase()
  if (keyword) {
    list = list.filter((order) =>
      [order.itemTitle, order.buyerName, order.sellerName, order.id].some((field) =>
        String(field).toLowerCase().includes(keyword)
      )
    )
  }
  if (query.status) list = list.filter((order) => order.status === query.status)
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const pageSize = Math.min(100, toPositiveInt(query.pageSize, 10))
  const page = toPositiveInt(query.page, 1)
  const total = list.length
  const start = (page - 1) * pageSize
  const itemIds = new Set(db.items.map((item) => item.id))
  const pageList = list.slice(start, start + pageSize).map((order) => ({
    ...order,
    itemExists: itemIds.has(order.itemId)
  }))
  return ok({ list: pageList, total, page, pageSize })
}

export function createOrder({ body, user }) {
  const db = getDb()
  if (user.role === 'admin') return fail(4003, '管理员账号不参与交易')
  const item = db.items.find((it) => it.id === body?.itemId)
  if (!item) return fail(4004, '商品不存在或已删除')
  if (item.sellerId === user.id) return fail(4090, '不能购买自己发布的商品')
  if (item.status !== 'onSale') {
    return fail(4090, item.status === 'reserved' ? '该商品已被预订，看看别的吧' : '该商品当前不可下单')
  }

  const payload = {
    tradeType: body?.tradeType,
    contactPhone: String(body?.contactPhone ?? '').trim(),
    remark: String(body?.remark ?? '').trim()
  }
  const error = validateOrderPayload(payload)
  if (error) return fail(4002, error)

  const now = new Date().toISOString()
  const order = {
    id: nextId('OR', db.orders),
    itemId: item.id,
    itemTitle: item.title,
    itemPrice: item.price,
    cover: item.cover,
    buyerId: user.id,
    buyerName: user.nickname,
    sellerId: item.sellerId,
    sellerName: item.sellerName,
    tradeType: payload.tradeType,
    status: 'pending',
    contactPhone: payload.contactPhone,
    remark: payload.remark,
    createdAt: now,
    updatedAt: now
  }
  // 同一同步代码块内完成“校验在售 → 锁定商品 → 写订单”，单线程下天然原子
  db.orders.push(order)
  item.status = 'reserved'
  saveDb()
  return ok({ ...order, itemExists: true })
}

export function updateOrderStatus({ params, body, user }) {
  const db = getDb()
  const order = db.orders.find((it) => it.id === params.id)
  if (!order) return fail(4004, '订单不存在')
  const item = db.items.find((it) => it.id === order.itemId)
  const action = body?.action
  const isBuyer = order.buyerId === user.id
  const isSeller = order.sellerId === user.id
  const isAdmin = user.role === 'admin'
  const now = new Date().toISOString()

  if (action === 'pay') {
    if (order.status !== 'pending') return fail(4090, '当前订单状态不可确认交易')
    if (!isBuyer) return fail(4003, '只有买家可以确认交易')
    order.status = 'trading'
  } else if (action === 'complete') {
    if (order.status !== 'trading') return fail(4090, '当前订单状态不可确认完成')
    if (!isBuyer) return fail(4003, '只有买家可以确认完成')
    order.status = 'completed'
    if (item) item.status = 'sold'
  } else if (action === 'cancel') {
    if (!ACTIVE_ORDER_STATUSES.includes(order.status)) return fail(4090, '当前订单状态不可取消')
    if (!(isBuyer || isSeller || isAdmin)) return fail(4003, '无权限取消该订单')
    order.status = 'cancelled'
    if (item) item.status = 'onSale'
  } else {
    return fail(4002, '未知的订单操作')
  }

  order.updatedAt = now
  saveDb()
  return ok({ ...order, itemExists: Boolean(item) })
}

/* ------------------------------ 统计 ------------------------------ */

export function statsOverview() {
  const db = getDb()
  const onSaleItems = db.items.filter((item) => item.status === 'onSale')
  const categoryStats = db.categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      value: onSaleItems.filter((item) => item.categoryId === category.id).length
    }))
    .filter((row) => row.value > 0)

  const orderStatusStats = ['pending', 'trading', 'completed', 'cancelled']
    .map((status) => ({
      status,
      name: ORDER_STATUS_META[status].label,
      value: db.orders.filter((order) => order.status === status).length
    }))
    .filter((row) => row.value > 0)

  const pad = (num) => String(num).padStart(2, '0')
  const last7Days = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    start.setDate(start.getDate() - offset)
    const end = start.getTime() + DAY
    last7Days.push({
      date: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
      label: `${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
      value: db.items.filter((item) => {
        const time = new Date(item.publishTime).getTime()
        return time >= start.getTime() && time < end
      }).length
    })
  }

  const completedAmount = db.orders
    .filter((order) => order.status === 'completed')
    .reduce((sum, order) => sum + Number(order.itemPrice || 0), 0)

  return ok({
    totalItems: db.items.length,
    onSaleCount: onSaleItems.length,
    reservedCount: db.items.filter((item) => item.status === 'reserved').length,
    orderCount: db.orders.length,
    completedAmount,
    categoryStats,
    orderStatusStats,
    last7Days
  })
}

/* ------------------------------ 用户管理 ------------------------------ */

export function listUsers({ query, user }) {
  if (user.role !== 'admin') return fail(4003, '无权限执行此操作')
  const db = getDb()
  let list = db.users.slice()
  const keyword = String(query.keyword ?? '').trim().toLowerCase()
  if (keyword) {
    list = list.filter((item) =>
      [item.username, item.nickname, item.college].some((field) =>
        String(field).toLowerCase().includes(keyword)
      )
    )
  }
  const pageSize = Math.min(100, toPositiveInt(query.pageSize, 10))
  const page = toPositiveInt(query.page, 1)
  const total = list.length
  const start = (page - 1) * pageSize
  return ok({
    list: list.slice(start, start + pageSize).map(toSafeUser),
    total,
    page,
    pageSize
  })
}

export function updateUserStatus({ params, body, user }) {
  if (user.role !== 'admin') return fail(4003, '无权限执行此操作')
  const db = getDb()
  const target = db.users.find((item) => item.id === params.id)
  if (!target) return fail(4004, '用户不存在')
  if (target.id === user.id) return fail(4003, '不能停用自己的账号')
  const status = body?.status
  if (!['active', 'disabled'].includes(status)) return fail(4002, '未知的用户状态')
  target.status = status
  saveDb()
  return ok(toSafeUser(target))
}

/* ------------------------------ 演示数据重置 ------------------------------ */

export function resetSystem({ user }) {
  if (user.role !== 'admin') return fail(4003, '无权限执行此操作')
  resetDb()
  return ok({ reset: true })
}
