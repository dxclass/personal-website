import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const getIdeas = async (req, res) => {
  try {
    const { category, status, page = 1, limit = 20 } = req.query
    const where = {}
    if (category && category !== 'all') where.category = category
    if (status && status !== 'all') where.status = status
    const skip = (parseInt(page) - 1) * parseInt(limit)
    const [ideas, total] = await Promise.all([
      prisma.workshopIdea.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
        include: { user: { select: { username: true } } }
      }),
      prisma.workshopIdea.count({ where })
    ])
    res.json({ ideas, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getIdea = async (req, res) => {
  try {
    const idea = await prisma.workshopIdea.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { user: { select: { username: true } } }
    })
    if (!idea) return res.status(404).json({ msg: '创意不存在' })
    res.json(idea)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const createIdea = async (req, res) => {
  try {
    const { title, description, category = '创意' } = req.body
    if (!title || !description) return res.status(400).json({ msg: '标题和描述不能为空' })
    const idea = await prisma.workshopIdea.create({
      data: { title, description, category, userId: req.user.id }
    })
    res.status(201).json(idea)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const updateIdea = async (req, res) => {
  try {
    const { title, description, category } = req.body
    const idea = await prisma.workshopIdea.findUnique({ where: { id: parseInt(req.params.id) } })
    if (!idea) return res.status(404).json({ msg: '创意不存在' })
    if (idea.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ msg: '无权修改' })
    const updated = await prisma.workshopIdea.update({
      where: { id: idea.id },
      data: { title, description, category }
    })
    res.json(updated)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const deleteIdea = async (req, res) => {
  try {
    const idea = await prisma.workshopIdea.findUnique({ where: { id: parseInt(req.params.id) } })
    if (!idea) return res.status(404).json({ msg: '创意不存在' })
    if (idea.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ msg: '无权删除' })
    await prisma.workshopIdea.delete({ where: { id: idea.id } })
    res.json({ msg: '已删除' })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const updateIdeaStatus = async (req, res) => {
  try {
    const { status } = req.body
    if (!['pending', 'approved', 'rejected', 'implemented'].includes(status)) {
      return res.status(400).json({ msg: '无效的状态' })
    }
    const idea = await prisma.workshopIdea.update({
      where: { id: parseInt(req.params.id) },
      data: { status }
    })
    res.json(idea)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getAllIdeas = async (req, res) => {
  try {
    const ideas = await prisma.workshopIdea.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { username: true } } }
    })
    res.json(ideas)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}
