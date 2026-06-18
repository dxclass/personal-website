import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const getComments = async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({ where: { gameId: parseInt(req.params.gameId) }, orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, username: true, avatar: true } } } })
    res.json(comments.map(c => ({ ...c, user: c.user.username, userAvatar: c.user.avatar })))
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const addComment = async (req, res) => {
  try {
    const { gameId, content } = req.body
    if (!content || !gameId) return res.status(400).json({ msg: '请填写评论内容' })
    const comment = await prisma.comment.create({ data: { content, gameId: parseInt(gameId), userId: req.user.id }, include: { user: { select: { id: true, username: true, avatar: true } } } })
    res.status(201).json({ ...comment, user: comment.user.username, userAvatar: comment.user.avatar })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const deleteComment = async (req, res) => {
  try {
    const comment = await prisma.comment.findUnique({ where: { id: parseInt(req.params.id) } })
    if (!comment) return res.status(404).json({ msg: '评论不存在' })
    if (comment.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ msg: '无权限删除此评论' })
    await prisma.comment.delete({ where: { id: parseInt(req.params.id) } })
    res.json({ msg: '评论已删除' })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getUserComments = async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, include: { game: { select: { id: true, title: true } } } })
    res.json(comments.map(c => ({ ...c, gameTitle: c.game.title })))
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getAllComments = async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({ orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, username: true } }, game: { select: { id: true, title: true } } } })
    res.json(comments.map(c => ({ ...c, username: c.user.username, gameTitle: c.game.title })))
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}
