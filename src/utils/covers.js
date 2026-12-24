/** 预设封面图库：避免把大图转 base64 存进 localStorage（5MB 上限会被撑爆） */
export const COVER_PRESETS = [
  { key: 'digital-1', label: '数码 · 夜幕蓝', url: '/covers/digital-1.svg' },
  { key: 'digital-2', label: '数码 · 薄荷青', url: '/covers/digital-2.svg' },
  { key: 'book-1', label: '图书 · 暖阳橙', url: '/covers/book-1.svg' },
  { key: 'book-2', label: '图书 · 墨绿', url: '/covers/book-2.svg' },
  { key: 'life-1', label: '生活 · 奶油黄', url: '/covers/life-1.svg' },
  { key: 'life-2', label: '生活 · 雾霾蓝', url: '/covers/life-2.svg' },
  { key: 'sport-1', label: '运动 · 活力红', url: '/covers/sport-1.svg' },
  { key: 'sport-2', label: '运动 · 森林绿', url: '/covers/sport-2.svg' },
  { key: 'cloth-1', label: '服饰 · 藕粉', url: '/covers/cloth-1.svg' },
  { key: 'cloth-2', label: '服饰 · 紫罗兰', url: '/covers/cloth-2.svg' },
  { key: 'other-1', label: '其他 · 星空', url: '/covers/other-1.svg' },
  { key: 'other-2', label: '其他 · 日落', url: '/covers/other-2.svg' }
]
