/**
 * 校验规则集中在这里。
 * 带 validateXxxPayload 的纯函数会被 Mock 层直接复用（不能 import element-plus）。
 */
export const CONDITION_VALUES = ['new', 'likeNew', 'good', 'fair']
export const TRADE_TYPE_VALUES = ['face', 'express', 'pickup']
export const PHONE_RE = /^1[3-9]\d{9}$/
const COVER_URL_RE = /^https?:\/\/\S+$/

export function hasAtMostTwoDecimals(value) {
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-8
}

function isBlank(value) {
  return value === null || value === undefined || value === ''
}

export function validateItemPayload(payload, categoryIds = []) {
  const data = payload || {}
  const title = String(data.title ?? '').trim()
  if (title.length < 2 || title.length > 30) return '标题需 2—30 个字（去空格后）'
  if (!categoryIds.includes(data.categoryId)) return '请选择合法的商品分类'

  const price = Number(data.price)
  if (!Number.isFinite(price) || price < 0.01 || price > 99999) {
    return '售价须为 0.01—99999 的正数'
  }
  if (!hasAtMostTwoDecimals(price)) return '售价最多保留两位小数'

  if (!isBlank(data.originalPrice)) {
    const originalPrice = Number(data.originalPrice)
    if (!Number.isFinite(originalPrice) || originalPrice <= 0 || originalPrice > 99999) {
      return '原价须为 0.01—99999 的正数'
    }
    if (!hasAtMostTwoDecimals(originalPrice)) return '原价最多保留两位小数'
    if (originalPrice < price) return '原价不能低于售价'
  }

  if (!CONDITION_VALUES.includes(data.condition)) return '请选择成色'

  const description = String(data.description ?? '').trim()
  if (description.length < 10 || description.length > 500) return '描述需 10—500 个字'

  const tradePlace = String(data.tradePlace ?? '').trim()
  if (tradePlace.length < 2 || tradePlace.length > 30) return '交易地点需 2—30 个字'

  if (!PHONE_RE.test(String(data.contactPhone ?? '').trim())) {
    return '请输入正确的 11 位手机号'
  }

  const cover = String(data.cover ?? '').trim()
  if (cover && !cover.startsWith('/covers/') && !COVER_URL_RE.test(cover)) {
    return '封面须为预设图或合法的 http(s) 链接'
  }
  return ''
}

export function validateOrderPayload(payload) {
  const data = payload || {}
  if (!TRADE_TYPE_VALUES.includes(data.tradeType)) return '请选择交易方式'
  if (!PHONE_RE.test(String(data.contactPhone ?? '').trim())) {
    return '请输入正确的 11 位手机号'
  }
  const remark = String(data.remark ?? '').trim()
  if (remark.length > 100) return '备注不能超过 100 个字'
  return ''
}

export function validateMessageContent(content) {
  const text = String(content ?? '').trim()
  if (text.length < 1 || text.length > 100) return '留言需 1—100 个字（不能全为空格）'
  return ''
}

/* ---------------- Element Plus 表单规则工厂 ---------------- */

export function textLengthRule(min, max, message) {
  return {
    trigger: 'blur',
    validator(rule, value, callback) {
      const text = String(value ?? '').trim()
      if (text.length < min || text.length > max) {
        callback(new Error(message))
        return
      }
      callback()
    }
  }
}

export function selectRule(message) {
  return { required: true, message, trigger: 'change' }
}

export function phoneRule() {
  return {
    trigger: 'blur',
    validator(rule, value, callback) {
      const phone = String(value ?? '').trim()
      if (!phone) {
        callback(new Error('请输入联系电话'))
        return
      }
      if (!PHONE_RE.test(phone)) {
        callback(new Error('请输入正确的 11 位手机号'))
        return
      }
      callback()
    }
  }
}

export function priceRule() {
  return {
    trigger: 'change',
    validator(rule, value, callback) {
      if (isBlank(value)) {
        callback(new Error('请输入售价'))
        return
      }
      const price = Number(value)
      if (!Number.isFinite(price) || price < 0.01 || price > 99999) {
        callback(new Error('售价须为 0.01—99999 的正数'))
        return
      }
      if (!hasAtMostTwoDecimals(price)) {
        callback(new Error('售价最多保留两位小数'))
        return
      }
      callback()
    }
  }
}

export function originalPriceRule(getPrice) {
  return {
    trigger: 'change',
    validator(rule, value, callback) {
      if (isBlank(value)) {
        callback()
        return
      }
      const originalPrice = Number(value)
      if (!Number.isFinite(originalPrice) || originalPrice <= 0 || originalPrice > 99999) {
        callback(new Error('原价须为 0.01—99999 的正数'))
        return
      }
      if (!hasAtMostTwoDecimals(originalPrice)) {
        callback(new Error('原价最多保留两位小数'))
        return
      }
      const price = Number(getPrice())
      if (Number.isFinite(price) && originalPrice < price) {
        callback(new Error('原价不能低于售价'))
        return
      }
      callback()
    }
  }
}

export function coverRule() {
  return {
    trigger: 'change',
    validator(rule, value, callback) {
      const cover = String(value ?? '').trim()
      if (!cover) {
        callback()
        return
      }
      if (cover.startsWith('/covers/') || COVER_URL_RE.test(cover)) {
        callback()
        return
      }
      callback(new Error('请输入合法的 http(s) 图片地址'))
    }
  }
}

export function usernameRule() {
  return {
    trigger: 'blur',
    validator(rule, value, callback) {
      const text = String(value ?? '').trim()
      if (!/^\w{3,16}$/.test(text)) {
        callback(new Error('请输入 3—16 位字母数字下划线用户名'))
        return
      }
      callback()
    }
  }
}

export function passwordRule() {
  return {
    trigger: 'blur',
    validator(rule, value, callback) {
      const text = String(value ?? '')
      if (text.length < 6 || text.length > 20) {
        callback(new Error('密码长度为 6—20 位'))
        return
      }
      callback()
    }
  }
}

export function remarkRule() {
  return textLengthRule(0, 100, '备注不能超过 100 个字')
}

export function messageRule() {
  return {
    trigger: 'blur',
    validator(rule, value, callback) {
      const text = String(value ?? '').trim()
      if (text.length < 1 || text.length > 100) {
        callback(new Error('留言需 1—100 个字（不能全为空格）'))
        return
      }
      callback()
    }
  }
}
