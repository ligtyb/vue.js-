let resetHandler = null

/** 由 router/index.js 注册真正的移除逻辑，store 退出登录时调用这里，避免与 router 循环依赖 */
export function registerRouteReset(handler) {
  resetHandler = handler
}

export function resetDynamicRoutes() {
  if (typeof resetHandler === 'function') resetHandler()
}
