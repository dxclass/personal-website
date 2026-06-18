<template>
  <div class="profile-page">
    <div class="profile-grid">
      <!-- Left Column: Profile Info & Favorites -->
      <section class="profile-main">
        <!-- Profile Card -->
        <div class="profile-card">
          <div class="profile-card-inner">
            <!-- Left: Avatar & Stats -->
            <div class="profile-avatar-section">
              <div class="avatar-wrapper">
                <UserAvatar :username="user.username" size="large" />
              </div>
              <div class="profile-identity">
                <h2 class="profile-name">{{ user.username }}</h2>
                <p class="profile-id">ID: {{ user.id }}</p>
              </div>
              <div class="profile-stats">
                <div class="stat-item">
                  <span class="stat-value">--</span>
                  <span class="stat-label">总时长</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ favorites.length }}</span>
                  <span class="stat-label">收藏</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">--</span>
                  <span class="stat-label">排行</span>
                </div>
              </div>
            </div>
            <!-- Right: Editable Form -->
            <div class="profile-form">
              <div class="form-group">
                <label>用户名</label>
                <div class="form-row">
                  <input class="form-input" type="text" :value="user.username" disabled />
                </div>
              </div>
              <div class="form-group">
                <label>电子邮箱</label>
                <div class="form-row">
                  <input class="form-input readonly" type="email" :value="user.email || '未设置'" disabled />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Favorites Section -->
        <div class="favorites-section">
          <div class="favorites-header">
            <div class="favorites-title">
              <h3>我的收藏</h3>
              <span class="count-badge">{{ favorites.length }}</span>
            </div>
          </div>
          <div class="favorites-grid" v-if="favorites.length > 0">
            <div
              v-for="g in favorites"
              :key="g.id"
              class="favorite-card"
              @click="$router.push(`/game/${g.id}`)"
            >
              <div class="favorite-thumb">
                <img v-if="g.coverUrl" :src="g.coverUrl" alt="cover" />
                <div v-else class="thumb-placeholder">
                  <span class="material-symbols-outlined">sports_esports</span>
                </div>
              </div>
              <div class="favorite-info">
                <h4>{{ g.title }}</h4>
                <p class="favorite-cat">{{ g.category || '未分类' }}</p>
                <button class="btn-play-small" @click.stop="$router.push(`/game/${g.id}`)">开始游戏</button>
              </div>
            </div>
          </div>
          <div v-else class="favorites-empty">
            <span class="material-symbols-outlined">favorite_border</span>
            <p>还没有收藏任何游戏</p>
          </div>
        </div>

        <!-- Comments Section -->
        <div class="comments-section">
          <div class="comments-header">
            <h3>我的评论</h3>
          </div>
          <div class="comments-list" v-if="comments.length > 0">
            <div v-for="c in comments" :key="c.id" class="comment-item">
              <div class="comment-game">{{ c.gameTitle || '未知游戏' }}</div>
              <div class="comment-content">{{ c.content }}</div>
              <div class="comment-time">{{ formatTime(c.createdAt) }}</div>
            </div>
          </div>
          <div v-else class="comments-empty">
            <span class="material-symbols-outlined">chat_bubble_outline</span>
            <p>还没有发表任何评论</p>
          </div>
        </div>
      </section>

      <!-- Right Sidebar -->
      <aside class="profile-sidebar">
        <!-- Leaderboard CTA -->
        <router-link to="/leaderboard" class="leaderboard-cta">
          <div class="cta-content">
            <h3>
              <span class="material-symbols-outlined">military_tech</span>
              全球排行榜
            </h3>
            <p>查看你在全球玩家中的实时竞技排名与荣誉勋章</p>
            <div class="cta-link">
              立即前往
              <span class="material-symbols-outlined">arrow_forward</span>
            </div>
          </div>
          <div class="cta-bg">
            <span class="material-symbols-outlined">trophy</span>
          </div>
        </router-link>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import { favoritesApi, commentsApi } from '../api'
import UserAvatar from '../components/UserAvatar.vue'

const userStore = useUserStore()
const user = ref({ ...userStore.user })
const favorites = ref([])
const comments = ref([])

const formatTime = t => new Date(t).toLocaleString()

onMounted(async () => {
  favorites.value = await favoritesApi.getList()
  comments.value = await commentsApi.getUserComments()
})
</script>

<style scoped>
.profile-page {
  max-width: 1280px;
  margin: 0 auto;
}
.profile-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: var(--gutter);
}
.profile-main {
  display: flex;
  flex-direction: column;
  gap: var(--gutter);
}

/* Profile Card */
.profile-card {
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  padding: 32px;
  border: 1px solid rgba(196, 197, 216, 0.3);
  box-shadow: var(--shadow-resting);
}
.profile-card-inner {
  display: flex;
  gap: 48px;
}
.profile-avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}
.avatar-wrapper {
  width: 128px;
  height: 128px;
  border-radius: 50%;
  border: 4px solid rgba(58, 103, 250, 0.2);
  padding: 4px;
  overflow: hidden;
}
.avatar-wrapper :deep(.user-avatar) {
  width: 100% !important;
  height: 100% !important;
  font-size: 48px !important;
}
.profile-identity {
  text-align: center;
}
.profile-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
}
.profile-id {
  font-size: 12px;
  color: var(--outline);
}
.profile-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  width: 100%;
  padding-top: 16px;
  border-top: 1px solid var(--outline-variant);
}
.stat-item {
  text-align: center;
}
.stat-value {
  display: block;
  font-size: 18px;
  font-weight: 600;
  color: var(--primary);
}
.stat-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--outline);
}

/* Profile Form */
.profile-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--on-surface-variant);
  margin-bottom: 8px;
}
.form-row {
  display: flex;
  gap: 8px;
}
.form-input {
  flex: 1;
  padding: 8px 16px;
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  font-size: 14px;
  color: var(--on-surface);
  outline: none;
  transition: all var(--transition-standard);
}
.form-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 1px var(--primary);
}
.form-input.readonly {
  background: var(--surface-container);
  color: var(--outline);
  cursor: not-allowed;
}
.btn-outline {
  padding: 8px 24px;
  border: 1px solid var(--primary);
  border-radius: var(--radius-default);
  background: transparent;
  color: var(--primary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-outline:hover {
  background: rgba(17, 76, 225, 0.05);
}
/* Favorites */
.favorites-section {
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(196, 197, 216, 0.3);
  box-shadow: var(--shadow-resting);
  overflow: hidden;
}
.favorites-header {
  padding: 24px;
  border-bottom: 1px solid var(--outline-variant);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.favorites-title {
  display: flex;
  align-items: center;
  gap: 12px;
}
.favorites-title h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
}
.count-badge {
  background: var(--primary-container);
  color: var(--on-primary-container);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 10px;
  font-weight: 700;
}
.favorites-grid {
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.favorite-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  border-radius: var(--radius-default);
  border: 1px solid rgba(196, 197, 216, 0.5);
  cursor: pointer;
  transition: all var(--transition-standard);
}
.favorite-card:hover {
  border-color: rgba(58, 103, 250, 0.5);
  background: var(--surface-container-low);
}
.favorite-thumb {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-default);
  overflow: hidden;
  flex-shrink: 0;
}
.favorite-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.thumb-placeholder {
  width: 100%;
  height: 100%;
  background: var(--surface-variant);
  display: flex;
  align-items: center;
  justify-content: center;
}
.thumb-placeholder .material-symbols-outlined {
  color: var(--outline-variant);
}
.favorite-info {
  flex: 1;
  min-width: 0;
}
.favorite-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--on-surface);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.favorite-cat {
  font-size: 12px;
  color: var(--outline);
  margin-top: 4px;
}
.btn-play-small {
  margin-top: 8px;
  background: var(--secondary-container);
  color: var(--on-secondary-container);
  padding: 4px 12px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-play-small:hover {
  filter: brightness(1.1);
}
.favorites-empty,
.comments-empty {
  padding: 48px 24px;
  text-align: center;
  color: var(--outline);
}
.favorites-empty .material-symbols-outlined,
.comments-empty .material-symbols-outlined {
  font-size: 48px;
  margin-bottom: 12px;
  display: block;
}

/* Comments */
.comments-section {
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(196, 197, 216, 0.3);
  box-shadow: var(--shadow-resting);
  overflow: hidden;
}
.comments-header {
  padding: 24px;
  border-bottom: 1px solid var(--outline-variant);
}
.comments-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
}
.comments-list {
  padding: 0;
}
.comment-item {
  padding: 16px 24px;
  border-bottom: 1px solid var(--outline-variant);
}
.comment-item:last-child {
  border-bottom: none;
}
.comment-game {
  font-size: 14px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 4px;
}
.comment-content {
  font-size: 14px;
  color: var(--on-surface-variant);
  margin-bottom: 4px;
}
.comment-time {
  font-size: 12px;
  color: var(--outline);
}

/* Sidebar */
.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--gutter);
}
.leaderboard-cta {
  display: block;
  background: var(--primary);
  color: var(--on-primary);
  border-radius: var(--radius-lg);
  padding: 24px;
  text-decoration: none;
  position: relative;
  overflow: hidden;
  transition: all var(--transition-standard);
}
.leaderboard-cta:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
}
.cta-content {
  position: relative;
  z-index: 1;
}
.cta-content h3 {
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.cta-content p {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 16px;
}
.cta-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 14px;
}
.cta-bg {
  position: absolute;
  right: -16px;
  bottom: -16px;
  opacity: 0.1;
}
.cta-bg .material-symbols-outlined {
  font-size: 120px;
}

/* Responsive */
@media (max-width: 1024px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 768px) {
  .profile-card-inner {
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }
  .profile-form {
    width: 100%;
  }
  .favorites-grid {
    grid-template-columns: 1fr;
  }
}
</style>
