import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const getPosts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query
    const where = {}
    if (category && category !== 'all') where.category = category
    if (search) where.OR = [
      { title: { contains: search } },
      { content: { contains: search } }
    ]
    const skip = (parseInt(page) - 1) * parseInt(limit)
    const [posts, total] = await Promise.all([
      prisma.communityPost.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
        include: { user: { select: { username: true } } }
      }),
      prisma.communityPost.count({ where })
    ])
    res.json({ posts, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getPost = async (req, res) => {
  try {
    const post = await prisma.communityPost.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { user: { select: { username: true } } }
    })
    if (!post) return res.status(404).json({ msg: '帖子不存在' })
    res.json(post)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const createPost = async (req, res) => {
  try {
    const { title, content, category = '讨论' } = req.body
    if (!title || !content) return res.status(400).json({ msg: '标题和内容不能为空' })
    const post = await prisma.communityPost.create({
      data: { title, content, category, userId: req.user.id }
    })
    res.status(201).json(post)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const updatePost = async (req, res) => {
  try {
    const { title, content, category } = req.body
    const post = await prisma.communityPost.findUnique({ where: { id: parseInt(req.params.id) } })
    if (!post) return res.status(404).json({ msg: '帖子不存在' })
    if (post.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ msg: '无权修改' })
    const updated = await prisma.communityPost.update({
      where: { id: post.id },
      data: { title, content, category }
    })
    res.json(updated)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const deletePost = async (req, res) => {
  try {
    const post = await prisma.communityPost.findUnique({ where: { id: parseInt(req.params.id) } })
    if (!post) return res.status(404).json({ msg: '帖子不存在' })
    if (post.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ msg: '无权删除' })
    await prisma.communityPost.delete({ where: { id: post.id } })
    res.json({ msg: '已删除' })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getAllPosts = async (req, res) => {
  try {
    const posts = await prisma.communityPost.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { username: true } } }
    })
    res.json(posts)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}
