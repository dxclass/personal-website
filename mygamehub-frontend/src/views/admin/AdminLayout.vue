<template>
  <div class="admin-layout">
    <!-- Sidebar -->
    <aside class="admin-sidebar">
      <div class="sidebar-logo">
        <span class="material-symbols-outlined logo-icon">sports_esports</span>
        <span class="logo-text">揽星 AI 游戏中枢</span>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-group">
          <div class="nav-group-title">概览</div>
          <router-link to="/admin" class="nav-link" :class="{ active: currentPath === '/admin' }">
            <span class="material-symbols-outlined">dashboard</span>
            <span>仪表盘</span>
          </router-link>
        </div>
        <div class="nav-group">
          <div class="nav-group-title">内容管理</div>
          <router-link to="/admin/games" class="nav-link" :class="{ active: currentPath === '/admin/games' }">
            <span class="material-symbols-outlined">sports_esports</span>
            <span>游戏管理</span>
          </router-link>
          <router-link to="/admin/comments" class="nav-link" :class="{ active: currentPath === '/admin/comments' }">
            <span class="material-symbols-outlined">chat</span>
            <span>评论管理</span>
          </router-link>
          <router-link to="/admin/community" class="nav-link" :class="{ active: currentPath === '/admin/community' }">
            <span class="material-symbols-outlined">forum</span>
            <span>社区管理</span>
          </router-link>
          <router-link to="/admin/workshop" class="nav-link" :class="{ active: currentPath === '/admin/workshop' }">
            <span class="material-symbols-outlined">lightbulb</span>
            <span>创意工坊</span>
          </router-link>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="user-info">
          <UserAvatar :username="userStore.user?.username" />
          <div class="user-detail">
            <span class="user-name">{{ userStore.user?.username }}</span>
            <span class="user-role">超级管理员</span>
          </div>
        </div>
        <div class="user-actions">
          <router-link to="/" class="action-btn" title="返回前台">
            <span class="material-symbols-outlined">open_in_new</span>
          </router-link>
          <button class="action-btn" title="退出登录" @click="logout">
            <span class="material-symbols-outlined">logout</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="admin-main">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../../stores/user'
import UserAvatar from '../../components/UserAvatar.vue'

const route = useRoute()
const userStore = useUserStore()
const currentPath = computed(() => route.path)
const logout = () => { userStore.logout(); location.href = '/' }
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fa;
}

/* Sidebar */
.admin-sidebar {
  width: 240px;
  background: #ffffff;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
}

.sidebar-logo {
  padding: 20px 20px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid #e5e7eb;
}
.logo-icon {
  font-size: 28px;
  color: var(--primary);
}
.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: #1a1a1e;
}

/* Nav */
.sidebar-nav {
  flex: 1;
  padding: 12px 0;
  overflow-y: auto;
}
.nav-group {
  margin-bottom: 8px;
}
.nav-group-title {
  padding: 8px 20px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #9a9aa4;
}
.nav-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  color: #5c5c66;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
  margin: 2px 0;
}
.nav-link:hover {
  background: #f5f7fa;
  color: #1a1a1e;
}
.nav-link.active {
  background: #eff6ff;
  color: var(--primary);
  border-left-color: var(--primary);
  font-weight: 600;
}
.nav-link .material-symbols-outlined {
  font-size: 20px;
}

/* Footer */
.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
}
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.user-info :deep(.user-avatar) {
  width: 36px !important;
  height: 36px !important;
  font-size: 16px !important;
}
.user-detail {
  display: flex;
  flex-direction: column;
}
.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1e;
}
.user-role {
  font-size: 11px;
  color: #9a9aa4;
}
.user-actions {
  display: flex;
  gap: 8px;
}
.action-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #ffffff;
  color: #9a9aa4;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
}
.action-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: #eff6ff;
}
.action-btn .material-symbols-outlined {
  font-size: 18px;
}

/* Main */
.admin-main {
  flex: 1;
  margin-left: 240px;
  padding: 24px;
  min-height: 100vh;
}
</style>
