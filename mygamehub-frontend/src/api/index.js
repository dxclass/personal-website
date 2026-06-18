import axios from 'axios'
import { ElMessage } from 'element-plus'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器 - 自动添加 token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}, error => Promise.reject(error))

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  res => res.data,
  err => {
    const msg = err.response?.data?.msg || '请求失败'
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    ElMessage.error(msg)
    return Promise.reject(err)
  }
)

// 用户认证 API
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data)
}

// 游戏 API
export const gamesApi = {
  getList: (params) => api.get('/games', { params }),
  getOne: (id) => api.get(`/games/${id}`),
  create: (data) => api.post('/games', data),
  update: (id, data) => api.put(`/games/${id}`, data),
  delete: (id) => api.delete(`/games/${id}`),
  upload: (formData) => api.post('/games/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  toggleLike: (id) => api.post(`/games/${id}/like`),
  getLikeStatus: (id) => api.get(`/games/${id}/like-status`),
  submitScore: (id, score) => api.post(`/games/${id}/scores`, { score }),
  getLeaderboard: (id, limit = 10) => api.get(`/games/${id}/scores/top`, { params: { limit } }),
  getAll: () => api.get('/games/all'),
  getRanking: (limit = 20) => api.get('/games/ranking', { params: { limit } })
}

// 评论 API
export const commentsApi = {
  getList: (gameId) => api.get(`/games/${gameId}/comments`),
  add: (data) => api.post('/comments', data),
  delete: (id) => api.delete(`/comments/${id}`),
  getUserComments: () => api.get('/comments/user'),
  getAll: () => api.get('/comments/all')
}

// 收藏 API
export const favoritesApi = {
  getList: () => api.get('/favorites'),
  add: (gameId) => api.post('/favorites', { gameId }),
  remove: (gameId) => api.delete(`/favorites/${gameId}`)
}

// 社区 API
export const communityApi = {
  getList: (params) => api.get('/community', { params }),
  getOne: (id) => api.get(`/community/${id}`),
  create: (data) => api.post('/community', data),
  update: (id, data) => api.put(`/community/${id}`, data),
  delete: (id) => api.delete(`/community/${id}`),
  getAll: () => api.get('/community/all')
}

// 创意工坊 API
export const workshopApi = {
  getList: (params) => api.get('/workshop', { params }),
  getOne: (id) => api.get(`/workshop/${id}`),
  create: (data) => api.post('/workshop', data),
  update: (id, data) => api.put(`/workshop/${id}`, data),
  delete: (id) => api.delete(`/workshop/${id}`),
  updateStatus: (id, status) => api.put(`/workshop/${id}/status`, { status }),
  getAll: () => api.get('/workshop/all')
}

export default api
