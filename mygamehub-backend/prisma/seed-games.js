import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

const games = [
  { id: 3, title: '贪吃蛇大作战', description: '经典贪吃蛇游戏，控制小蛇吃掉食物不断变长，小心不要撞墙或咬到自己！支持键盘和触屏操作。', category: '休闲', gameUrl: '/games/3/index.html', coverUrl: '/covers/3.jpg' },
  { id: 4, title: '霓虹打砖块', description: '经典街机打砖块游戏，控制挡板反弹弹球击碎所有彩色砖块。3条生命，全部击碎即可通关！', category: '街机', gameUrl: '/games/4/index.html', coverUrl: '/covers/4.jpg' },
  { id: 5, title: '接金币大师', description: '控制篮子左右移动接住从天而降的金币，漏接太多游戏结束。金币速度会越来越快，挑战你的反应极限！', category: '敏捷', gameUrl: '/games/5/index.html', coverUrl: '/covers/5.jpg' },
  { id: 6, title: '星际守卫者', description: '操控底部炮台射击从天而降的异形敌人，保卫基地！敌人会越来越强，你能坚持多久？', category: '射击', gameUrl: '/games/6/index.html', coverUrl: '/covers/6.jpg' },
  { id: 7, title: '记忆翻牌挑战', description: '考验记忆力的经典翻牌游戏，找出所有配对的卡片。步数越少分数越高，挑战你的大脑极限！', category: '益智', gameUrl: '/games/7/index.html', coverUrl: '/covers/7.jpg' },
  { id: 8, title: '颜色跳跃', description: '控制小球在彩色平台间跳跃，只有颜色匹配才能站稳。点击切换颜色，反应要快！', category: '敏捷', gameUrl: '/games/8/index.html', coverUrl: '/covers/8.jpg' },
  { id: 9, title: '飞机大战', description: '驾驶战机消灭敌机，收集道具强化火力。多种敌机类型，血条系统，经典竖版射击游戏体验！', category: '射击', gameUrl: '/games/9/index.html', coverUrl: '/covers/9.jpg' },
  { id: 10, title: '迷宫逃脱', description: '随机生成的迷宫，从起点走到终点。共5关难度递增，用时越短分数越高，考验你的方向感！', category: '益智', gameUrl: '/games/10/index.html', coverUrl: '/covers/10.jpg' },
  { id: 11, title: '数字华容道', description: '经典15 puzzle数字滑块游戏，将打乱的数字按顺序排列。步数越少分数越高，烧脑益智挑战！', category: '益智', gameUrl: '/games/11/index.html', coverUrl: '/covers/11.jpg' },
  { id: 12, title: '节奏大师', description: '跟随音乐节奏点击下落的音符，完美、良好、错过三种判定。连击越高分数加成越多，感受音乐的魅力！', category: '音乐', gameUrl: '/games/12/index.html', coverUrl: '/covers/12.jpg' },
]

async function main() {
  for (const g of games) {
    const existing = await prisma.game.findFirst({ where: { title: g.title } })
    if (existing) {
      console.log(`已存在: ${g.title} (id=${existing.id})`)
      continue
    }
    const created = await prisma.game.create({
      data: { ...g, uploaderId: 1, status: 'published' }
    })
    console.log(`已创建: ${g.title} (id=${created.id})`)
  }
  console.log('全部完成！')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
