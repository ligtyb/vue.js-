import request from './request'

export function getOrders(params) {
  return request.get('/orders', { params })
}

export function createOrder(data) {
  return request.post('/orders', data)
}

export function updateOrderStatus(id, action) {
  return request.put(`/orders/${id}/status`, { action })
}
