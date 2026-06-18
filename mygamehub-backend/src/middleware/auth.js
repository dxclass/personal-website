import jwt from 'jsonwebtoken'

export const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ msg: '未授权，请先登录' })
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch { return res.status(401).json({ msg: 'Token无效' }) }
}

export const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ msg: '需要管理员权限' })
  next()
}
