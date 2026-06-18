import express from 'express'
import multer from 'multer'
import * as authCtrl from '../controllers/authController.js'
import * as gameCtrl from '../controllers/gameController.js'
import * as commentCtrl from '../controllers/commentController.js'
import * as favoriteCtrl from '../controllers/favoriteController.js'
import * as scoreCtrl from '../controllers/scoreController.js'
import * as communityCtrl from '../controllers/communityController.js'
import * as workshopCtrl from '../controllers/workshopController.js'
import { auth, adminOnly } from '../middleware/auth.js'

const router = express.Router()
const upload = multer({ dest: 'uploads/' })

// 认证
router.post('/auth/register', authCtrl.register)
router.post('/auth/login', authCtrl.login)
router.get('/auth/profile', auth, authCtrl.getProfile)
router.put('/auth/profile', auth, authCtrl.updateProfile)

// 游戏
router.get('/games', gameCtrl.getGames)
router.get('/games/all', auth, adminOnly, gameCtrl.getAllGames)
router.get('/games/ranking', gameCtrl.getGameRanking)
router.get('/games/:id', gameCtrl.getGame)
router.post('/games', auth, adminOnly, gameCtrl.createGame)
router.put('/games/:id', auth, adminOnly, gameCtrl.updateGame)
router.delete('/games/:id', auth, adminOnly, gameCtrl.deleteGame)
router.post('/games/upload', auth, adminOnly, upload.fields([{ name: 'zipFile', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), gameCtrl.uploadGame)
router.post('/games/:id/like', auth, gameCtrl.toggleLike)
router.get('/games/:id/like-status', auth, gameCtrl.getLikeStatus)
router.post('/games/:id/scores', auth, scoreCtrl.submitScore)
router.get('/games/:id/scores/top', scoreCtrl.getLeaderboard)
router.get('/games/:id/comments', commentCtrl.getComments)

// 评论
router.post('/comments', auth, commentCtrl.addComment)
router.delete('/comments/:id', auth, commentCtrl.deleteComment)
router.get('/comments/user', auth, commentCtrl.getUserComments)
router.get('/comments/all', auth, adminOnly, commentCtrl.getAllComments)

// 收藏
router.get('/favorites', auth, favoriteCtrl.getFavorites)
router.post('/favorites', auth, favoriteCtrl.addFavorite)
router.delete('/favorites/:gameId', auth, favoriteCtrl.removeFavorite)

// 社区
router.get('/community', communityCtrl.getPosts)
router.get('/community/all', auth, adminOnly, communityCtrl.getAllPosts)
router.get('/community/:id', communityCtrl.getPost)
router.post('/community', auth, communityCtrl.createPost)
router.put('/community/:id', auth, communityCtrl.updatePost)
router.delete('/community/:id', auth, communityCtrl.deletePost)

// 创意工坊
router.get('/workshop', workshopCtrl.getIdeas)
router.get('/workshop/all', auth, adminOnly, workshopCtrl.getAllIdeas)
router.get('/workshop/:id', workshopCtrl.getIdea)
router.post('/workshop', auth, workshopCtrl.createIdea)
router.put('/workshop/:id', auth, workshopCtrl.updateIdea)
router.delete('/workshop/:id', auth, workshopCtrl.deleteIdea)
router.put('/workshop/:id/status', auth, adminOnly, workshopCtrl.updateIdeaStatus)

export default router
