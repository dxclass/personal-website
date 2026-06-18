import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const submitScore = async (req, res) => {
  try {
    const { score } = req.body
    if (score === undefined) return res.status(400).json({ msg: '请提供分数' })
    const gameId = parseInt(req.params.id)
    const userId = req.user.id
    const existing = await prisma.score.findFirst({ where: { gameId, userId } })
    if (existing) {
      if (score > existing.score) {
        await prisma.score.update({ where: { id: existing.id }, data: { score } })
        return res.json({ msg: '分数已更新', score, isNewRecord: true })
      }
      return res.json({ msg: '分数未超过当前记录', score: existing.score, isNewRecord: false })
    }
    await prisma.score.create({ data: { score, gameId, userId } })
    res.status(201).json({ msg: '分数提交成功', score, isNewRecord: true })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getLeaderboard = async (req, res) => {
  try {
    const scores = await prisma.score.findMany({ where: { gameId: parseInt(req.params.id) }, orderBy: { score: 'desc' }, take: parseInt(req.query.limit) || 10, include: { user: { select: { id: true, username: true } } } })
    res.json(scores.map((s, i) => ({ rank: i + 1, score: s.score, username: s.user.username, userId: s.user.id })))
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}
