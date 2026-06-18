import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const getFavorites = async (req, res) => {
  try {
    const favorites = await prisma.favorite.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, include: { game: true } })
    res.json(favorites.map(f => f.game))
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const addFavorite = async (req, res) => {
  try {
    const { gameId } = req.body
    if (!gameId) return res.status(400).json({ msg: '缺少游戏ID' })
    const existing = await prisma.favorite.findFirst({ where: { userId: req.user.id, gameId: parseInt(gameId) } })
    if (existing) return res.status(400).json({ msg: '已经收藏过了' })
    await prisma.favorite.create({ data: { userId: req.user.id, gameId: parseInt(gameId) } })
    res.status(201).json({ msg: '收藏成功' })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const removeFavorite = async (req, res) => {
  try {
    const existing = await prisma.favorite.findFirst({ where: { userId: req.user.id, gameId: parseInt(req.params.gameId) } })
    if (!existing) return res.status(404).json({ msg: '收藏不存在' })
    await prisma.favorite.delete({ where: { id: existing.id } })
    res.json({ msg: '已取消收藏' })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}
