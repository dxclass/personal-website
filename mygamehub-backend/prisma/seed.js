import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import 'dotenv/config'
const prisma = new PrismaClient()

async function main() {
  const existing = await prisma.user.findUnique({ where: { username: process.env.ADMIN_USERNAME || 'admin' } })
  if (!existing) {
    await prisma.user.create({
      data: {
        username: process.env.ADMIN_USERNAME || 'admin',
        email: process.env.ADMIN_EMAIL || 'admin@example.com',
        password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10),
        role: 'admin'
      }
    })
    console.log('✅ 管理员用户已创建')
  }
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect())
