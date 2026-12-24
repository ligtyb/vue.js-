/**
 * 种子数据：32 条商品、5 个用户、8 条订单、12 条留言、6 个分类。
 * 时间按“首次初始化时刻往前回推”，保证近 7 天发布趋势图有数据。
 * 生成后执行一致性自检，数据自相矛盾直接抛错（开发期问题尽早暴露）。
 */
export const SEED_VERSION = 3

const HOUR = 60 * 60 * 1000

function isoBefore(now, hours) {
  return new Date(now - hours * HOUR).toISOString()
}

export function buildSeedDb(now = Date.now()) {
  const categories = [
    { id: 'cat_digital', name: '数码电子', icon: 'Monitor', sort: 1 },
    { id: 'cat_book', name: '图书教材', icon: 'Reading', sort: 2 },
    { id: 'cat_life', name: '生活用品', icon: 'HomeFilled', sort: 3 },
    { id: 'cat_sport', name: '运动户外', icon: 'Basketball', sort: 4 },
    { id: 'cat_cloth', name: '服饰鞋包', icon: 'Handbag', sort: 5 },
    { id: 'cat_other', name: '其他', icon: 'MoreFilled', sort: 6 }
  ]

  const userSeeds = [
    ['u_admin', 'admin', 'Admin@2026', '站点管理员', 'admin', '学生工作处', '13800000001', 'active', 150],
    ['u_linxia', 'linxia', 'Vue@2026', '林晓雨', 'student', '计算机学院', '13811112222', 'active', 140],
    ['u_chenmo', 'chenmo', 'Vue@2026', '陈默', 'student', '软件工程学院', '13922223333', 'active', 130],
    ['u_zhaoyue', 'zhaoyue', 'Vue@2026', '赵玥', 'student', '外国语学院', '13733334444', 'active', 125],
    ['u_wuhao', 'wuhao', 'Vue@2026', '吴昊', 'student', '机电工程学院', '13644445555', 'disabled', 120]
  ]
  const users = userSeeds.map(
    ([id, username, password, nickname, role, college, phone, status, daysAgo]) => ({
      id,
      username,
      password,
      nickname,
      role,
      college,
      phone,
      avatar: '',
      status,
      createdAt: isoBefore(now, daysAgo * 24)
    })
  )
  const studentByKey = Object.fromEntries(
    users.filter((u) => u.role === 'student').map((u) => [u.username, u])
  )

  const itemSeeds = [
    ['SP20260001', '九成新 iPad Air 5 64G 配原装笔', 'cat_digital', 2650, 4399, 'likeNew', 'onSale', 'chenmo', '东区食堂门口', '/covers/digital-1.svg', 2, 186, '自用一年，屏幕无划痕，电池健康 91%，配原装充电线和二代笔，可当面验机。'],
    ['SP20260002', '雅马哈 F310 民谣吉他', 'cat_other', 380, 799, 'good', 'onSale', 'linxia', '学生活动中心', '/covers/other-1.svg', 1, 92, '大一社团排练买的，41 寸缺角款，音色正常，送琴包和变调夹。'],
    ['SP20260003', '同济版高等数学上下册（第七版）', 'cat_book', 25, 68, 'good', 'onSale', 'zhaoyue', '图书馆一楼', '/covers/book-1.svg', 5, 64, '上册有少量重点标记，下册基本全新，无缺页，适合大一复习用。'],
    ['SP20260004', '24 寸 IPS 显示器', 'cat_digital', 420, 899, 'likeNew', 'onSale', 'wuhao', '6 号宿舍楼下', '/covers/digital-2.svg', 3, 121, '1080P 75Hz，带 HDMI 线，屏幕无坏点，右下角有一条轻微划痕。'],
    ['SP20260005', '迪卡侬 RC100 公路自行车', 'cat_sport', 1299, 2199, 'good', 'reserved', 'chenmo', '南门自行车棚', '/covers/sport-1.svg', 6, 158, '车架 51 码，骑行约 800 公里，变速顺畅，送车锁和打气筒。'],
    ['SP20260006', '小米空气净化器 2S', 'cat_life', 260, 599, 'likeNew', 'sold', 'linxia', '3 号宿舍楼下', '/covers/life-1.svg', 9, 205, '用了一个学期，滤芯剩余约 70%，宿舍小空间够用，可试机。'],
    ['SP20260007', '大学英语四级高频词汇', 'cat_book', 12, 45, 'fair', 'onSale', 'zhaoyue', '图书馆一楼', '/covers/book-2.svg', 0, 37, '书角有磨损，内页干净，附带真题高频词手写笔记，便宜出。'],
    ['SP20260008', '罗技 G304 无线游戏鼠标', 'cat_digital', 95, 199, 'likeNew', 'onSale', 'wuhao', '6 号宿舍楼下', '/covers/digital-1.svg', 4, 143, '用了一年，左右键正常，送两节五号电池和原装接收器。'],
    ['SP20260009', '优衣库轻型羽绒服 170 码', 'cat_cloth', 150, 399, 'good', 'onSale', 'linxia', '3 号宿舍楼下', '/covers/cloth-1.svg', 8, 77, '只穿过几次，无破损无污渍，可当场试穿，冬天图书馆必备。'],
    ['SP20260010', '宿舍小功率电煮锅 1.5L', 'cat_life', 45, 89, 'good', 'onSale', 'chenmo', '东区食堂门口', '/covers/life-2.svg', 2, 56, '可控温，煮面煮粥都行，内胆不粘涂层完好，送一个蒸笼。'],
    ['SP20260011', '尤尼克斯 NR7000i 羽毛球拍', 'cat_sport', 280, 480, 'good', 'onSale', 'zhaoyue', '体育馆入口', '/covers/sport-2.svg', 6, 88, '已穿 24 磅线，握把重新缠过，拍框有一处小掉漆，不影响使用。'],
    ['SP20260012', 'Nintendo Switch OLED 续航版', 'cat_digital', 1750, 2599, 'likeNew', 'reserved', 'chenmo', '南门快递站', '/covers/digital-2.svg', 2, 231, '主机屏幕一直贴膜，带底座和两个手柄，送塞尔达卡带，可验机。'],
    ['SP20260013', '小米护眼台灯 Pro', 'cat_life', 55, 169, 'good', 'sold', 'linxia', '3 号宿舍楼下', '/covers/life-1.svg', 11, 164, '无可视频闪，亮度调节正常，底座有轻微使用痕迹。'],
    ['SP20260014', '汉服齐胸襦裙 158 码', 'cat_cloth', 120, 328, 'likeNew', 'onSale', 'zhaoyue', '图书馆一楼', '/covers/cloth-2.svg', 3, 49, '社团演出穿过一次，已清洗，配同色披帛，尺码适合 155—163。'],
    ['SP20260015', '双翘滑板 8.0 英寸', 'cat_sport', 160, 399, 'good', 'onSale', 'wuhao', '南门自行车棚', '/covers/sport-1.svg', 7, 72, '板面有正常磨损，轴承顺滑，送一套备用轮和 T 型工具。'],
    ['SP20260016', 'JBL GO3 蓝牙便携音箱', 'cat_digital', 210, 349, 'good', 'onSale', 'linxia', '3 号宿舍楼下', '/covers/digital-1.svg', 0, 58, '音质正常，防水网罩无破损，续航约 4 小时，配 Type-C 线。'],
    ['SP20260017', '《数据结构（C 语言版）》严蔚敏', 'cat_book', 20, 45, 'good', 'onSale', 'chenmo', '东区食堂门口', '/covers/book-1.svg', 5, 33, '正版教材，有课堂笔记，重点章节已用便利贴标出。'],
    ['SP20260018', '折叠衣架收纳箱 50L', 'cat_life', 15, 39, 'good', 'onSale', 'zhaoyue', '3 号宿舍楼下', '/covers/life-2.svg', 12, 41, '可折叠，容量 50L，装被子衣服都够，箱体无破损。'],
    ['SP20260019', '骆驼 40L 登山包', 'cat_sport', 180, 369, 'likeNew', 'onSale', 'wuhao', '体育馆入口', '/covers/sport-2.svg', 4, 96, '带防雨罩，背负系统完好，只背过两次短途，拉链顺滑。'],
    ['SP20260020', '罗技 K380 蓝牙键盘', 'cat_digital', 110, 219, 'good', 'onSale', 'chenmo', '东区食堂门口', '/covers/digital-2.svg', 15, 69, '可同时连三台设备，按键全部正常，送两节七号电池。'],
    ['SP20260021', '《会计学原理》第 24 版', 'cat_book', 22, 58, 'likeNew', 'onSale', 'zhaoyue', '图书馆一楼', '/covers/book-1.svg', 2, 28, '几乎全新，仅前两章有铅笔划记，可擦除，适合选修课。'],
    ['SP20260022', '飞利浦电动牙刷 HX6730', 'cat_life', 90, 299, 'good', 'offShelf', 'linxia', '3 号宿舍楼下', '/covers/life-1.svg', 18, 45, '机身正常，已换新刷头，充电器齐全，因毕业清柜暂时下架。'],
    ['SP20260023', '腾龙 18-200 镜头（佳能口）', 'cat_digital', 680, 1299, 'good', 'onSale', 'wuhao', '6 号宿舍楼下', '/covers/digital-1.svg', 6, 112, '变焦顺畅，镜片无霉无雾，带 UV 镜和遮光罩，可试拍。'],
    ['SP20260024', '加厚瑜伽垫 183×61', 'cat_sport', 35, 79, 'good', 'onSale', 'zhaoyue', '体育馆入口', '/covers/sport-1.svg', 10, 31, '8mm 加厚，防滑纹路完好，只用过几次，送收纳绑带。'],
    ['SP20260025', '韩版双肩小背包', 'cat_cloth', 60, 159, 'good', 'onSale', 'linxia', '学生活动中心', '/covers/cloth-1.svg', 17, 24, '容量适合上课，可放 14 寸电脑，拉链和肩带都完好。'],
    ['SP20260026', '机械键盘青轴 87 键', 'cat_digital', 130, 299, 'good', 'onSale', 'chenmo', '东区食堂门口', '/covers/digital-2.svg', 22, 135, '青轴手感清脆，键帽有轻微打油，无按键失灵，带编织数据线。'],
    ['SP20260027', '考研政治肖秀荣三件套', 'cat_book', 30, 89, 'good', 'onSale', 'linxia', '图书馆一楼', '/covers/book-1.svg', 9, 52, '精讲精练有少量划重点，1000 题已做完一遍，可擦除重做。'],
    ['SP20260028', '美的迷你电风扇', 'cat_life', 65, 149, 'likeNew', 'sold', 'chenmo', '3 号宿舍楼下', '/covers/life-2.svg', 14, 109, '两档风速，噪音小，扇叶已擦干净，夏天宿舍床头正好。'],
    ['SP20260029', '篮球（斯伯丁 7 号）', 'cat_sport', 85, 199, 'good', 'onSale', 'wuhao', '体育馆入口', '/covers/sport-1.svg', 20, 67, '7 号标准球，手感正常，表皮有正常磨损，已打足气。'],
    ['SP20260030', '品牌防晒冲锋衣 M 码', 'cat_cloth', 220, 599, 'likeNew', 'onSale', 'zhaoyue', '图书馆一楼', '/covers/cloth-2.svg', 25, 38, '三合一可拆内胆，防水拉链完好，仅春游穿过一次，M 码偏宽松。'],
    ['SP20260031', '九成新电吉他效果器', 'cat_other', 260, 680, 'good', 'offShelf', 'chenmo', '学生活动中心', '/covers/other-2.svg', 33, 81, '失真、延迟、混响效果正常，电源适配器齐全，暂时下架等换弦。'],
    ['SP20260032', '校园文创帆布包', 'cat_other', 18, 39, 'new', 'onSale', 'linxia', '学生活动中心', '/covers/other-1.svg', 30, 26, '校庆文创全新未使用，加厚帆布，容量大，可装电脑和课本。']
  ]

  const items = itemSeeds.map(
    (
      [
        id,
        title,
        categoryId,
        price,
        originalPrice,
        condition,
        status,
        sellerKey,
        tradePlace,
        cover,
        daysAgo,
        views,
        description
      ],
      index
    ) => {
      const seller = studentByKey[sellerKey]
      return {
        id,
        title,
        categoryId,
        price,
        originalPrice,
        condition,
        status,
        description,
        sellerId: seller.id,
        sellerName: seller.nickname,
        contactPhone: seller.phone,
        tradePlace,
        cover,
        publishTime: isoBefore(now, daysAgo * 24 + ((index * 5) % 12)),
        views
      }
    }
  )

  const itemById = Object.fromEntries(items.map((item) => [item.id, item]))

  const orderSeeds = [
    ['SP20260006', 'chenmo', 'face', 'completed', 8 * 24, 8 * 24 - 4, '当面验货，已确认收货'],
    ['SP20260013', 'zhaoyue', 'pickup', 'completed', 9 * 24, 9 * 24 - 6, '宿舍楼下自提'],
    ['SP20260028', 'linxia', 'face', 'completed', 12 * 24, 12 * 24 - 5, '试机后当面交易'],
    ['SP20260005', 'linxia', 'face', 'trading', 2 * 24, 24, '周末南门车棚看车'],
    ['SP20260012', 'zhaoyue', 'face', 'pending', 30, 30, '想当面确认主机和手柄成色'],
    ['SP20260001', 'linxia', 'face', 'cancelled', 24, 23, '时间没约上，先取消'],
    ['SP20260020', 'zhaoyue', 'express', 'cancelled', 12 * 24, 12 * 24 - 2, '邮寄费用没谈拢'],
    ['SP20260026', 'linxia', 'pickup', 'cancelled', 20 * 24, 20 * 24 - 3, '改买其他配列了']
  ]

  const orders = orderSeeds.map(
    ([itemId, buyerKey, tradeType, status, createdHoursAgo, updatedHoursAgo, remark], index) => {
      const item = itemById[itemId]
      const buyer = studentByKey[buyerKey]
      return {
        id: `OR2026${String(index + 1).padStart(4, '0')}`,
        itemId: item.id,
        itemTitle: item.title,
        itemPrice: item.price,
        cover: item.cover,
        buyerId: buyer.id,
        buyerName: buyer.nickname,
        sellerId: item.sellerId,
        sellerName: item.sellerName,
        tradeType,
        status,
        contactPhone: buyer.phone,
        remark,
        createdAt: isoBefore(now, createdHoursAgo),
        updatedAt: isoBefore(now, updatedHoursAgo)
      }
    }
  )

  const messageSeeds = [
    ['SP20260001', 'linxia', '请问还在吗？配件和笔都齐全吗？', 20],
    ['SP20260001', 'chenmo', '都在，原装线和二代笔，可以当面试用。', 18],
    ['SP20260002', 'zhaoyue', '琴弦是新换的吗？', 16],
    ['SP20260002', 'linxia', '上个月刚换的弦，手感还不错。', 14],
    ['SP20260003', 'chenmo', '这两本有笔记吗？', 40],
    ['SP20260003', 'zhaoyue', '有少量重点标记，不影响阅读。', 38],
    ['SP20260004', 'linxia', '显示器有没有坏点？', 30],
    ['SP20260004', 'wuhao', '测过，没有坏点，右下角有一条轻微划痕。', 28],
    ['SP20260008', 'chenmo', '鼠标用了多久？', 50],
    ['SP20260008', 'wuhao', '用了半年，左右键和滚轮都正常。', 47],
    ['SP20260016', 'zhaoyue', '音箱能连电脑吗？', 2],
    ['SP20260016', 'linxia', '可以，蓝牙和 AUX 都行。', 1]
  ]

  const messages = messageSeeds.map(([itemId, authorKey, content, hoursAgo], index) => {
    const author = users.find((u) => u.username === authorKey)
    return {
      id: `MSG${String(index + 1).padStart(4, '0')}`,
      itemId,
      authorId: author.id,
      authorName: author.nickname,
      content,
      createdAt: isoBefore(now, hoursAgo)
    }
  })

  const db = {
    seedVersion: SEED_VERSION,
    createdAt: new Date(now).toISOString(),
    categories,
    users,
    items,
    orders,
    messages
  }

  assertSeedConsistency(db)
  return db
}

/** 种子数据一致性自检：商品与订单状态必须严格对应，避免演示时出现“已售出还能下单”这类脏数据 */
function assertSeedConsistency(db) {
  const activeStatuses = new Set(['pending', 'trading'])
  const activeOrderItemIds = new Set()
  const completedItemIds = new Set()
  const cancelledItemIds = new Set()

  for (const order of db.orders) {
    const item = db.items.find((it) => it.id === order.itemId)
    if (!item) throw new Error(`种子订单 ${order.id} 引用了不存在的商品 ${order.itemId}`)
    if (order.buyerId === order.sellerId) throw new Error(`种子订单 ${order.id} 出现自己买自己`)
    if (item.sellerId !== order.sellerId) throw new Error(`种子订单 ${order.id} 卖家与商品不一致`)
    if (activeStatuses.has(order.status)) {
      if (activeOrderItemIds.has(order.itemId)) throw new Error('同一商品出现多笔进行中订单')
      activeOrderItemIds.add(order.itemId)
    } else if (order.status === 'completed') {
      completedItemIds.add(order.itemId)
    } else if (order.status === 'cancelled') {
      cancelledItemIds.add(order.itemId)
    }
  }

  const reservedIds = new Set(db.items.filter((it) => it.status === 'reserved').map((it) => it.id))
  const soldIds = new Set(db.items.filter((it) => it.status === 'sold').map((it) => it.id))
  const onSaleIds = new Set(db.items.filter((it) => it.status === 'onSale').map((it) => it.id))

  const sameSet = (a, b) => a.size === b.size && [...a].every((v) => b.has(v))
  if (!sameSet(activeOrderItemIds, reservedIds)) {
    throw new Error('种子数据不一致：进行中订单与已预订商品集合不相等')
  }
  if (!sameSet(completedItemIds, soldIds)) {
    throw new Error('种子数据不一致：已完成订单与已售出商品集合不相等')
  }
  for (const id of cancelledItemIds) {
    if (!onSaleIds.has(id)) throw new Error(`种子数据不一致：已取消订单的商品 ${id} 未回到在售`)
  }
}
