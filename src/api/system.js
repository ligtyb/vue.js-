import request from './request'

export function resetDemoData() {
  return request.post('/system/reset')
}
