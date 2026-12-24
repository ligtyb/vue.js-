import request from './request'

export function getCategories() {
  return request.get('/categories')
}

export function getItems(params) {
  return request.get('/items', { params })
}

export function getItemDetail(id, countView = false) {
  return request.get(`/items/${id}`, { params: { countView: countView ? 1 : 0 } })
}

export function createItem(data) {
  return request.post('/items', data)
}

export function updateItem(id, data) {
  return request.put(`/items/${id}`, data)
}

export function deleteItem(id) {
  return request.delete(`/items/${id}`)
}

export function updateShelf(id, action) {
  return request.patch(`/items/${id}/shelf`, { action })
}

export function batchItems(ids, action) {
  return request.post('/items/batch', { ids, action })
}

export function getMessages(itemId) {
  return request.get(`/items/${itemId}/messages`)
}

export function addMessage(itemId, content) {
  return request.post(`/items/${itemId}/messages`, { content })
}
