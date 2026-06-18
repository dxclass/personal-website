import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function seed() {
  const existing = await prisma.game.findFirst({ where: { title: '恐龙跑酷' } })
  if (existing) {
    console.log(`恐龙跑酷游戏已存在 (id=${existing.id})，更新信息...`)
    await prisma.game.update({
      where: { id: existing.id },
      data: { description: '经典的像素恐龙跑酷游戏！操控小恐龙跳跃躲避仙人掌障碍物，挑战最高分。按空格键或点击屏幕跳跃，速度会越来越快！', category: '动作', gameUrl: '/games/2/index.html', coverUrl: '/covers/2.jpg' }
    })
    console.log('✅ 恐龙跑酷游戏已更新')
  } else {
    await prisma.game.create({
      data: { title: '恐龙跑酷', description: '经典的像素恐龙跑酷游戏！操控小恐龙跳跃躲避仙人掌障碍物，挑战最高分。按空格键或点击屏幕跳跃，速度会越来越快！', category: '动作', gameUrl: '/games/2/index.html', coverUrl: '/covers/2.jpg', playCount: 0, likeCount: 0, uploaderId: 1 }
    })
    console.log('✅ 恐龙跑酷游戏已添加')
  }
  await prisma.$disconnect()
}

seed().catch(e => { console.error(e); process.exit(1) })