import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
const prisma = new PrismaClient()

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body
    if (!username || !email || !password) return res.status(400).json({ msg: '请填写所有必填字段' })
    const existing = await prisma.user.findFirst({ where: { OR: [{ username }, { email }] } })
    if (existing) return res.status(400).json({ msg: '用户名或邮箱已被注册' })
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({ data: { username, email, password: hashedPassword } })
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.status(201).json({ msg: '注册成功', user: { id: user.id, username, email, role: user.role }, token })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const login = async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) return res.status(400).json({ msg: '请填写用户名和密码' })
    const user = await prisma.user.findUnique({ where: { username } })
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ msg: '用户名或密码错误' })
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ msg: '登录成功', user: { id: user.id, username: user.username, email: user.email, role: user.role, avatar: user.avatar }, token })
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, username: true, email: true, role: true, avatar: true, createdAt: true } })
    if (!user) return res.status(404).json({ msg: '用户不存在' })
    res.json(user)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}

export const updateProfile = async (req, res) => {
  try {
    const { avatar } = req.body
    const user = await prisma.user.update({ where: { id: req.user.id }, data: { avatar }, select: { id: true, username: true, email: true, role: true, avatar: true } })
    res.json(user)
  } catch (e) { console.error(e); res.status(500).json({ msg: '服务器错误' }) }
}
