import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import AdmZip from 'adm-zip'
const prisma = new PrismaClient()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const getGames = async (req, res) => {
  try {
    const { category, search, sort, page = 1, limit = 12 } = req.query
    const where = { status: 'published' }
    if (category && category !== 'all') where.category = category
    if (search) where.OR = [{ title: { contains: search } }, { description: { contains: search } }]
    let orderBy = { createdAt: 'desc' }
    if (sort === 'playCount') orderBy = { playCount: 'desc' }
    if (sort === 'likeCount') orderBy = { likeCount: 'desc' }
    const skip = (parseInt(page) - 1) * parseInt(limit)
    const [games, total] = await Promise.all([
      prisma.game.findMany({ where, orderBy, skip, take: parseInt(limit) }),
      prisma.game.count({ where })
    ])
    res.json({ games, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getGame = async (req, res) => {
  try {
    const game = await prisma.game.findUnique({ where: { id: parseInt(req.params.id) } })
    if (!game || game.status !== 'published') return res.status(404).json({ msg: '游戏不存在' })
    await prisma.game.update({ where: { id: game.id }, data: { playCount: { increment: 1 } } })
    res.json({ ...game, playCount: game.playCount + 1 })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const createGame = async (req, res) => {
  try {
    const { title, description, category } = req.body
    if (!title || !description || !category) return res.status(400).json({ msg: '请填写所有必填字段' })
    const game = await prisma.game.create({ data: { title, description, category, uploaderId: req.user.id } })
    res.status(201).json(game)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const updateGame = async (req, res) => {
  try {
    const { title, description, category, status } = req.body
    const game = await prisma.game.update({ where: { id: parseInt(req.params.id) }, data: { title, description, category, status } })
    res.json(game)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const deleteGame = async (req, res) => {
  try {
    const gameId = parseInt(req.params.id)
    const game = await prisma.game.findUnique({ where: { id: gameId } })
    if (!game) return res.status(404).json({ msg: '游戏不存在' })
    const gamesDir = path.join(__dirname, '../../public/games', String(gameId))
    if (fs.existsSync(gamesDir)) fs.rmSync(gamesDir, { recursive: true, force: true })
    if (game.coverUrl) {
      const coverPath = path.join(__dirname, '../../public', game.coverUrl)
      if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath)
    }
    await prisma.game.delete({ where: { id: gameId } })
    res.json({ msg: '游戏已删除' })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const uploadGame = async (req, res) => {
  try {
    const { title, description, category } = req.body
    if (!title || !description || !category) return res.status(400).json({ msg: '请填写所有必填字段' })
    if (!req.files?.zipFile || !req.files?.coverImage) return res.status(400).json({ msg: '请上传游戏包和封面图' })
    const zipFile = req.files.zipFile[0]
    const coverImage = req.files.coverImage[0]
    if (zipFile.size > 50 * 1024 * 1024) return res.status(400).json({ msg: '游戏包不能超过50MB' })
    
    // 先创建游戏记录获取ID
    const game = await prisma.game.create({ data: { title, description, category, uploaderId: req.user.id } })
    const gameId = game.id
    
    const gamesDir = path.join(__dirname, '../../public/games', String(gameId))
    if (fs.existsSync(gamesDir)) fs.rmSync(gamesDir, { recursive: true, force: true })
    fs.mkdirSync(gamesDir, { recursive: true })
    
    const zip = new AdmZip(zipFile.path)
    const entries = zip.getEntries()
    for (const entry of entries) {
      if (entry.entryName.includes('..') || entry.entryName.startsWith('/')) {
        await prisma.game.delete({ where: { id: gameId } })
        return res.status(400).json({ msg: '无效的游戏包' })
      }
    }
    zip.extractAllTo(gamesDir, true)
    
    let gameUrl = `/games/${gameId}/index.html`
    const indexFiles = entries.filter(e => e.entryName.endsWith('index.html'))
    if (indexFiles.length > 0) {
      gameUrl = `/games/${gameId}/${indexFiles[0].entryName}`
    } else {
      const htmlFiles = entries.filter(e => e.entryName.endsWith('.html'))
      if (htmlFiles.length > 0) gameUrl = `/games/${gameId}/${htmlFiles[0].entryName}`
    }
    
    const coversDir = path.join(__dirname, '../../public/covers')
    if (!fs.existsSync(coversDir)) fs.mkdirSync(coversDir, { recursive: true })
    const coverExt = path.extname(coverImage.originalname)
    const coverPath = path.join(coversDir, `${gameId}${coverExt}`)
    fs.copyFileSync(coverImage.path, coverPath)
    const coverUrl = `/covers/${gameId}${coverExt}`
    
    const updated = await prisma.game.update({ where: { id: gameId }, data: { gameUrl, coverUrl } })
    fs.unlinkSync(zipFile.path)
    fs.unlinkSync(coverImage.path)
    res.json(updated)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const toggleLike = async (req, res) => {
  try {
    const userId = req.user.id
    const gameId = parseInt(req.params.id)
    const existing = await prisma.favorite.findFirst({ where: { userId, gameId } })
    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } })
      await prisma.game.update({ where: { id: gameId }, data: { likeCount: { decrement: 1 } } })
      res.json({ liked: false, msg: '已取消点赞' })
    } else {
      await prisma.favorite.create({ data: { userId, gameId } })
      await prisma.game.update({ where: { id: gameId }, data: { likeCount: { increment: 1 } } })
      res.json({ liked: true, msg: '点赞成功' })
    }
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getLikeStatus = async (req, res) => {
  try {
    const like = await prisma.favorite.findFirst({ where: { userId: req.user.id, gameId: parseInt(req.params.id) } })
    res.json({ liked: !!like })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getAllGames = async (req, res) => {
  try {
    const games = await prisma.game.findMany({ orderBy: { createdAt: 'desc' } })
    res.json(games)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

// 游戏热度排行榜
export const getGameRanking = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20
    const games = await prisma.game.findMany({
      where: { status: 'published' },
      include: {
        _count: { select: { comments: true, scores: true } }
      }
    })
    // 批量查询上传者信息
    const uploaderIds = [...new Set(games.map(g => g.uploaderId))]
    const uploaders = await prisma.user.findMany({
      where: { id: { in: uploaderIds } },
      select: { id: true, username: true }
    })
    const uploaderMap = new Map(uploaders.map(u => [u.id, u]))
    // 热度公式：点赞*5 + 游玩*2 + 评论*10 + 分数提交数*3
    const ranked = games.map(g => {
      const heat = g.likeCount * 5 + g.playCount * 2 + (g._count?.comments || 0) * 10 + (g._count?.scores || 0) * 3
      return {
        id: g.id,
        title: g.title,
        coverUrl: g.coverUrl,
        category: g.category,
        likeCount: g.likeCount,
        playCount: g.playCount,
        commentCount: g._count?.comments || 0,
        scoreCount: g._count?.scores || 0,
        uploader: uploaderMap.get(g.uploaderId) || { id: g.uploaderId, username: '未知' },
        heat
      }
    }).sort((a, b) => b.heat - a.heat).slice(0, limit)
    res.json(ranked.map((g, i) => ({ ...g, rank: i + 1 })))
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}
