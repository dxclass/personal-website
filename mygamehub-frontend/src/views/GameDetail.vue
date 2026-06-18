<template>
  <div class="game-detail" v-if="game">
    <!-- Game Header -->
    <div class="detail-header">
      <div class="detail-cover">
        <img v-if="game.coverUrl" :src="game.coverUrl" alt="cover" />
        <div v-else class="cover-placeholder">
          <span class="material-symbols-outlined">sports_esports</span>
        </div>
      </div>
      <div class="detail-info">
        <div class="detail-tags">
          <span class="tag">{{ game.category || '游戏' }}</span>
        </div>
        <h1 class="detail-title">{{ game.title }}</h1>
        <p class="detail-desc">{{ game.description }}</p>
        <div class="detail-stats">
          <div class="stat">
            <span class="material-symbols-outlined">favorite</span>
            <span>{{ game.likeCount || 0 }} 点赞</span>
          </div>
          <div class="stat">
            <span class="material-symbols-outlined">play_arrow</span>
            <span>{{ game.playCount || 0 }} 游玩</span>
          </div>
        </div>
        <div class="detail-actions">
          <button
            class="btn-like"
            :class="{ active: liked }"
            @click="toggleLike"
          >
            <span class="material-symbols-outlined">{{ liked ? 'favorite' : 'favorite_border' }}</span>
            {{ liked ? '取消点赞' : '点赞' }}
          </button>
          <button
            class="btn-fav"
            :class="{ active: favorited }"
            @click="toggleFavorite"
          >
            <span class="material-symbols-outlined">{{ favorited ? 'bookmark' : 'bookmark_border' }}</span>
            {{ favorited ? '取消收藏' : '收藏' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Game Player -->
    <div class="game-player-section">
      <GameIframe :gameUrl="game.gameUrl" :gameId="game.id" @score-submitted="fetchLeaderboard" />
    </div>

    <!-- Leaderboard -->
    <div class="section-card" v-if="leaderboard.length > 0">
      <div class="section-header">
        <h3>
          <span class="material-symbols-outlined">military_tech</span>
          排行榜 TOP 10
        </h3>
      </div>
      <div class="leaderboard-mini">
        <div
          v-for="(item, index) in leaderboard"
          :key="index"
          class="lb-item"
          :class="[`rank-${index + 1}`, { 'is-self': item.isCurrentUser }]"
        >
          <div class="lb-rank">
            <div v-if="index < 3" class="lb-trophy" :class="['gold', 'silver', 'bronze'][index]">
              <span class="material-symbols-outlined">emoji_events</span>
            </div>
            <span v-else class="lb-num">{{ item.rank || index + 1 }}</span>
          </div>
          <div class="lb-player">
            <UserAvatar :username="item.username" />
            <span>{{ item.username }}</span>
          </div>
          <div class="lb-score">{{ item.score?.toLocaleString() }}</div>
        </div>
      </div>
    </div>

    <!-- Comments -->
    <div class="section-card">
      <div class="section-header">
        <h3>
          <span class="material-symbols-outlined">chat</span>
          评论 ({{ comments.length }})
        </h3>
      </div>
      <CommentSection :gameId="game.id" :comments="comments" @refresh="fetchComments" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'
import { gamesApi, favoritesApi } from '../api'
import GameIframe from '../components/GameIframe.vue'
import CommentSection from '../components/CommentSection.vue'
import UserAvatar from '../components/UserAvatar.vue'

const route = useRoute()
const userStore = useUserStore()
const game = ref(null)
const comments = ref([])
const leaderboard = ref([])
const liked = ref(false)
const favorited = ref(false)

const fetchGame = async () => {
  game.value = await gamesApi.getOne(route.params.id)
  if (userStore.isLoggedIn) liked.value = (await gamesApi.getLikeStatus(route.params.id)).liked
}
const fetchComments = async () => comments.value = await gamesApi.getComments(route.params.id)
const fetchLeaderboard = async () => leaderboard.value = await gamesApi.getLeaderboard(route.params.id)
const checkFavorite = async () => {
  if (userStore.isLoggedIn) {
    const favs = await favoritesApi.getList()
    favorited.value = favs.some(f => f.id === parseInt(route.params.id))
  }
}
const toggleLike = async () => {
  if (!userStore.isLoggedIn) { ElMessage.warning('请先登录'); return }
  const res = await gamesApi.toggleLike(route.params.id)
  liked.value = res.liked
  ElMessage.success(res.msg)
  fetchGame()
}
const toggleFavorite = async () => {
  if (!userStore.isLoggedIn) { ElMessage.warning('请先登录'); return }
  if (favorited.value) await favoritesApi.remove(route.params.id)
  else await favoritesApi.add(route.params.id)
  favorited.value = !favorited.value
  ElMessage.success(favorited.value ? '已收藏' : '已取消收藏')
}
onMounted(() => { fetchGame(); fetchComments(); fetchLeaderboard(); checkFavorite() })
</script>

<style scoped>
.game-detail {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: var(--gutter);
}

/* Header */
.detail-header {
  display: flex;
  gap: 32px;
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
  box-shadow: var(--shadow-resting);
  overflow: hidden;
}
.detail-cover {
  width: 320px;
  height: 240px;
  flex-shrink: 0;
  overflow: hidden;
}
.detail-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-placeholder {
  width: 100%;
  height: 100%;
  background: var(--surface-container);
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover-placeholder .material-symbols-outlined {
  font-size: 64px;
  color: var(--outline-variant);
}
.detail-info {
  padding: 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.detail-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.tag {
  padding: 4px 12px;
  background: rgba(17, 76, 225, 0.1);
  color: var(--primary);
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
}
.detail-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 12px;
}
.detail-desc {
  font-size: 14px;
  color: var(--on-surface-variant);
  line-height: 20px;
  margin-bottom: 16px;
  flex: 1;
}
.detail-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}
.stat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--on-surface-variant);
}
.stat .material-symbols-outlined {
  font-size: 18px;
}
.detail-actions {
  display: flex;
  gap: 12px;
}
.btn-like, .btn-fav {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  border-radius: var(--radius-default);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-like {
  border: 1px solid var(--outline-variant);
  background: transparent;
  color: var(--on-surface-variant);
}
.btn-like:hover, .btn-like.active {
  border-color: var(--error);
  color: var(--error);
  background: var(--error-container);
}
.btn-fav {
  border: 1px solid var(--outline-variant);
  background: transparent;
  color: var(--on-surface-variant);
}
.btn-fav:hover, .btn-fav.active {
  border-color: var(--secondary-container);
  color: var(--secondary);
  background: rgba(253, 124, 39, 0.1);
}

/* Section Card */
.section-card {
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
  box-shadow: var(--shadow-resting);
  overflow: hidden;
}
.section-header {
  padding: 20px 24px;
  border-bottom: 1px solid var(--outline-variant);
}
.section-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
  display: flex;
  align-items: center;
  gap: 8px;
}
.section-header .material-symbols-outlined {
  color: var(--primary);
}

/* Leaderboard Mini */
.leaderboard-mini {
  padding: 8px;
}
.lb-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-radius: var(--radius-default);
  transition: background var(--transition-standard);
}
.lb-item:hover {
  background: var(--surface-container-low);
}
.lb-item.is-self {
  background: rgba(58, 103, 250, 0.1);
}
.lb-rank {
  width: 36px;
  display: flex;
  justify-content: center;
  flex-shrink: 0;
}
.lb-trophy {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}
.lb-trophy .material-symbols-outlined {
  font-size: 16px;
  font-variation-settings: 'FILL' 1;
}
.lb-trophy.gold { background: linear-gradient(135deg, #FFD700, #FFA500); }
.lb-trophy.silver { background: linear-gradient(135deg, #C0C0C0, #808080); }
.lb-trophy.bronze { background: linear-gradient(135deg, #CD7F32, #8B4513); }
.lb-num {
  font-size: 14px;
  font-weight: 700;
  color: var(--on-surface-variant);
}
.lb-player {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  font-size: 14px;
  color: var(--on-surface);
}
.lb-player :deep(.user-avatar) {
  width: 32px !important;
  height: 32px !important;
  font-size: 14px !important;
}
.lb-score {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary);
}

/* Responsive */
@media (max-width: 768px) {
  .detail-header {
    flex-direction: column;
  }
  .detail-cover {
    width: 100%;
    height: 200px;
  }
}
</style>
