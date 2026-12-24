import * as handlers from './handlers'
import { getDb } from './db'

/**
 * Axios 自定义 adapter：请求仍完整经过 axios 实例与拦截器，
 * 只是把网络这一层换成了本地 Mock 处理器。
 */
const routes = [
  { method: 'POST', path: /^\/auth\/login$/, handler: handlers.login, public: true },
  { method: 'GET', path: /^\/auth\/profile$/, handler: handlers.profile },
  { method: 'GET', path: /^\/categories$/, handler: handlers.listCategories },

  { method: 'POST', path: /^\/items\/batch$/, handler: handlers.batchItems },
  { method: 'PATCH', path: /^\/items\/(?<id>[^/]+)\/shelf$/, handler: handlers.updateShelf },
  { method: 'GET', path: /^\/items\/(?<id>[^/]+)\/messages$/, handler: handlers.listMessages },
  { method: 'POST', path: /^\/items\/(?<id>[^/]+)\/messages$/, handler: handlers.addMessage },
  { method: 'GET', path: /^\/items$/, handler: handlers.listItems },
  { method: 'POST', path: /^\/items$/, handler: handlers.createItem },
  { method: 'GET', path: /^\/items\/(?<id>[^/]+)$/, handler: handlers.getItemDetail },
  { method: 'PUT', path: /^\/items\/(?<id>[^/]+)$/, handler: handlers.updateItem },
  { method: 'DELETE', path: /^\/items\/(?<id>[^/]+)$/, handler: handlers.deleteItem },

  { method: 'GET', path: /^\/orders$/, handler: handlers.listOrders },
  { method: 'POST', path: /^\/orders$/, handler: handlers.createOrder },
  { method: 'PUT', path: /^\/orders\/(?<id>[^/]+)\/status$/, handler: handlers.updateOrderStatus },

  { method: 'GET', path: /^\/stats\/overview$/, handler: handlers.statsOverview },

  { method: 'GET', path: /^\/users$/, handler: handlers.listUsers },
  { method: 'PUT', path: /^\/users\/(?<id>[^/]+)\/status$/, handler: handlers.updateUserStatus },

  { method: 'POST', path: /^\/system\/reset$/, handler: handlers.resetSystem }
]

function parseRequest(config) {
  let rawUrl = String(config.url || '')
  const baseURL = String(config.baseURL || '')
  if (baseURL && rawUrl.startsWith(baseURL)) rawUrl = rawUrl.slice(baseURL.length)

  const [path, queryString = ''] = rawUrl.split('?')
  const query = {}
  new URLSearchParams(queryString).forEach((value, key) => {
    query[key] = value
  })
  if (config.params && typeof config.params === 'object') {
    Object.entries(config.params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') query[key] = value
    })
  }
  return { path, query }
}

function parseBody(data) {
  if (data === null || data === undefined || data === '') return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

function getAuthToken(config) {
  const headers = config.headers || {}
  const auth =
    typeof headers.get === 'function' ? headers.get('Authorization') : headers.Authorization
  if (!auth) return ''
  return String(auth).replace(/^Bearer\s+/i, '').trim()
}

function resolveUser(db, token) {
  const matched = /^mock-token-([A-Za-z0-9_]+)-\d+$/.exec(token || '')
  if (!matched) return null
  const user = db.users.find((item) => item.username === matched[1])
  if (!user || user.status !== 'active') return null
  return user
}

function matchRoute(method, path) {
  for (const route of routes) {
    if (route.method !== method) continue
    const matched = route.path.exec(path)
    if (matched) {
      const params = {}
      if (matched.groups) {
        Object.entries(matched.groups).forEach(([key, value]) => {
          params[key] = decodeURIComponent(value)
        })
      }
      return { route, params }
    }
  }
  return null
}

function cloneData(data) {
  if (data === null || data === undefined) return data ?? null
  try {
    return structuredClone(data)
  } catch {
    return JSON.parse(JSON.stringify(data))
  }
}

export function mockAdapter(config) {
  const method = String(config.method || 'get').toUpperCase()
  const { path, query } = parseRequest(config)
  const matched = matchRoute(method, path)

  return new Promise((resolve) => {
    const delay = 180 + Math.floor(Math.random() * 200)
    setTimeout(() => {
      const respond = (payload) =>
        resolve({
          data: payload,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          request: {}
        })

      if (!matched) {
        respond({ code: 4004, message: `接口不存在：${method} ${path}`, data: null })
        return
      }

      try {
        const db = getDb()
        let user = null
        if (!matched.route.public) {
          user = resolveUser(db, getAuthToken(config))
          if (!user) {
            respond({ code: 401, message: '登录已过期，请重新登录', data: null })
            return
          }
        }

        const result = matched.route.handler({
          params: matched.params,
          query,
          body: parseBody(config.data),
          user
        })
        if (!result || typeof result.code !== 'number') {
          respond({ code: 5000, message: '服务开小差了，请稍后重试', data: null })
          return
        }
        respond({
          code: result.code,
          message: result.message || (result.code === 200 ? 'ok' : '操作失败'),
          data: result.code === 200 ? cloneData(result.data) : null
        })
      } catch {
        respond({ code: 5000, message: '服务开小差了，请稍后重试', data: null })
      }
    }, delay)
  })
}
