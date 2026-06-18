<template>
  <div class="admin-dashboard">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <span class="material-symbols-outlined">dashboard</span>
        <h1>仪表盘</h1>
      </div>
      <div class="header-right">
        <router-link to="/admin/games" class="btn-action">
          <span class="material-symbols-outlined">add</span>
          上传游戏
        </router-link>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: #eff6ff; color: #2563eb;">
          <span class="material-symbols-outlined">sports_esports</span>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.games }}</span>
          <span class="stat-label">游戏</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #f0fdf4; color: #16a34a;">
          <span class="material-symbols-outlined">group</span>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.users }}</span>
          <span class="stat-label">用户</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #fef3c7; color: #d97706;">
          <span class="material-symbols-outlined">chat</span>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.comments }}</span>
          <span class="stat-label">评论</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #fce7f3; color: #db2777;">
          <span class="material-symbols-outlined">forum</span>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.posts }}</span>
          <span class="stat-label">社区帖子</span>
        </div>
      </div>
    </div>

    <!-- Content Grid -->
    <div class="content-grid">
      <!-- Quick Actions -->
      <div class="panel">
        <div class="panel-header">
          <h3>快捷操作</h3>
        </div>
        <div class="quick-actions">
          <router-link to="/admin/games" class="quick-item">
            <div class="quick-icon" style="background: #eff6ff; color: #2563eb;">
              <span class="material-symbols-outlined">upload</span>
            </div>
            <div class="quick-info">
              <span class="quick-title">上传游戏</span>
              <span class="quick-desc">添加新的AI游戏到平台</span>
            </div>
            <span class="material-symbols-outlined quick-arrow">chevron_right</span>
          </router-link>
          <router-link to="/admin/community" class="quick-item">
            <div class="quick-icon" style="background: #f0fdf4; color: #16a34a;">
              <span class="material-symbols-outlined">forum</span>
            </div>
            <div class="quick-info">
              <span class="quick-title">管理社区</span>
              <span class="quick-desc">审核和管理社区帖子</span>
            </div>
            <span class="material-symbols-outlined quick-arrow">chevron_right</span>
          </router-link>
          <router-link to="/admin/workshop" class="quick-item">
            <div class="quick-icon" style="background: #fef3c7; color: #d97706;">
              <span class="material-symbols-outlined">lightbulb</span>
            </div>
            <div class="quick-info">
              <span class="quick-title">审核创意</span>
              <span class="quick-desc">审核用户提交的游戏创意</span>
            </div>
            <span class="material-symbols-outlined quick-arrow">chevron_right</span>
          </router-link>
          <router-link to="/admin/comments" class="quick-item">
            <div class="quick-icon" style="background: #fce7f3; color: #db2777;">
              <span class="material-symbols-outlined">chat</span>
            </div>
            <div class="quick-info">
              <span class="quick-title">管理评论</span>
              <span class="quick-desc">查看和删除不当评论</span>
            </div>
            <span class="material-symbols-outlined quick-arrow">chevron_right</span>
          </router-link>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="panel">
        <div class="panel-header">
          <h3>最近动态</h3>
        </div>
        <div class="activity-list" v-if="recentItems.length > 0">
          <div v-for="item in recentItems" :key="item.id" class="activity-item">
            <div class="activity-icon" :style="{ background: item.iconBg, color: item.iconColor }">
              <span class="material-symbols-outlined">{{ item.icon }}</span>
            </div>
            <div class="activity-info">
              <span class="activity-title">{{ item.title }}</span>
              <span class="activity-meta">{{ item.meta }}</span>
            </div>
            <span class="activity-time">{{ item.time }}</span>
          </div>
        </div>
        <div v-else class="empty-activity">
          <span class="material-symbols-outlined">inbox</span>
          <p>暂无最近动态</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { gamesApi, commentsApi, communityApi, workshopApi } from '../../api'

const stats = ref({ games: 0, users: 0, comments: 0, posts: 0 })
const recentItems = ref([])

const fetchStats = async () => {
  const [games, comments, posts, ideas] = await Promise.all([
    gamesApi.getAll(),
    commentsApi.getAll(),
    communityApi.getAll(),
    workshopApi.getAll()
  ])
  stats.value.games = games.length
  stats.value.comments = comments.length
  stats.value.posts = posts.length

  const items = []
  games.slice(0, 3).forEach(g => {
    items.push({
      id: 'g' + g.id,
      icon: 'sports_esports',
      iconBg: '#eff6ff',
      iconColor: '#2563eb',
      title: g.title,
      meta: `${g.playCount || 0} 次游玩 · ${g.likeCount || 0} 次点赞`,
      time: formatDate(g.createdAt)
    })
  })
  posts.slice(0, 3).forEach(p => {
    items.push({
      id: 'p' + p.id,
      icon: 'forum',
      iconBg: '#fce7f3',
      iconColor: '#db2777',
      title: p.title,
      meta: `by ${p.user?.username || '未知'}`,
      time: formatDate(p.createdAt)
    })
  })
  ideas.slice(0, 3).forEach(i => {
    items.push({
      id: 'i' + i.id,
      icon: 'lightbulb',
      iconBg: '#fef3c7',
      iconColor: '#d97706',
      title: i.title,
      meta: `by ${i.user?.username || '未知'} · ${statusText(i.status)}`,
      time: formatDate(i.createdAt)
    })
  })
  recentItems.value = items
}

const statusText = (s) => ({ pending: '待审核', approved: '已通过', rejected: '已拒绝', implemented: '已实现' }[s] || s)
const formatDate = (t) => {
  if (!t) return '--'
  const d = new Date(t)
  return `${d.getMonth() + 1}-${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

onMounted(fetchStats)
</script>

<style scoped>
.admin-dashboard {
  max-width: 1200px;
}

/* Page Header */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.header-left .material-symbols-outlined {
  font-size: 24px;
  color: var(--primary);
}
.header-left h1 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1e;
}
.btn-action {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--primary);
  color: #ffffff;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}
.btn-action:hover {
  background: var(--primary-container);
}
.btn-action .material-symbols-outlined {
  font-size: 18px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  border: 1px solid #e5e7eb;
}
.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.stat-icon .material-symbols-outlined {
  font-size: 24px;
}
.stat-info {
  display: flex;
  flex-direction: column;
}
.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1e;
  line-height: 1.2;
}
.stat-label {
  font-size: 13px;
  color: #9a9aa4;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* Panel */
.panel {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}
.panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
}
.panel-header h3 {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1e;
}

/* Quick Actions */
.quick-actions {
  padding: 8px;
}
.quick-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 12px;
  border-radius: 8px;
  text-decoration: none;
  transition: background 0.2s ease;
}
.quick-item:hover {
  background: #f5f7fa;
}
.quick-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.quick-icon .material-symbols-outlined {
  font-size: 20px;
}
.quick-info {
  flex: 1;
}
.quick-title {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1e;
}
.quick-desc {
  display: block;
  font-size: 12px;
  color: #9a9aa4;
  margin-top: 2px;
}
.quick-arrow {
  font-size: 20px;
  color: #d1d5db;
}

/* Activity List */
.activity-list {
  max-height: 360px;
  overflow-y: auto;
}
.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid #f3f4f6;
}
.activity-item:last-child {
  border-bottom: none;
}
.activity-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.activity-icon .material-symbols-outlined {
  font-size: 18px;
}
.activity-info {
  flex: 1;
  min-width: 0;
}
.activity-title {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1e;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.activity-meta {
  display: block;
  font-size: 12px;
  color: #9a9aa4;
  margin-top: 2px;
}
.activity-time {
  font-size: 12px;
  color: #9a9aa4;
  flex-shrink: 0;
}
.empty-activity {
  padding: 48px 20px;
  text-align: center;
  color: #9a9aa4;
}
.empty-activity .material-symbols-outlined {
  font-size: 40px;
  margin-bottom: 8px;
  display: block;
  color: #d1d5db;
}
.empty-activity p {
  font-size: 14px;
}

/* Responsive */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
