<template>
  <div class="app-layout" v-if="!isAdminLayout">
    <!-- Top Navigation Bar -->
    <header class="app-header">
      <div class="header-inner">
        <div class="header-left">
          <router-link to="/" class="logo">揽星 AI 游戏中枢</router-link>
          <nav class="nav-links">
            <router-link to="/" class="nav-item" :class="{ active: currentRoute === '/' }">首页</router-link>
            <router-link to="/community" class="nav-item" :class="{ active: currentRoute === '/community' }">社区</router-link>
            <router-link to="/workshop" class="nav-item" :class="{ active: currentRoute === '/workshop' }">创意工坊</router-link>
            <router-link to="/leaderboard" class="nav-item" :class="{ active: currentRoute === '/leaderboard' }">排行榜</router-link>
            <router-link v-if="userStore.isLoggedIn" to="/profile" class="nav-item" :class="{ active: currentRoute === '/profile' }">个人中心</router-link>
          </nav>
        </div>
        <div class="header-right">
          <template v-if="userStore.isLoggedIn">
            <UserAvatar :username="userStore.user?.username" />
            <span class="username">{{ userStore.user?.username }}</span>
            <button class="btn-logout" @click="logout">
              <span class="material-symbols-outlined">logout</span>
              退出
            </button>
          </template>
          <template v-else>
            <router-link to="/login" class="btn-login">登录</router-link>
            <router-link to="/register" class="btn-register">注册</router-link>
          </template>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="app-main">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="app-footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <h4>揽星 AI 游戏中枢</h4>
          <p>致力于提供最高品质的AI驱动游戏体验，结合最前沿的LLM技术，开启属于你的第二人生。</p>
        </div>
        <div class="footer-links">
          <div class="footer-col">
            <h5>平台</h5>
            <a href="#">关于我们</a>
            <a href="#">开发者门户</a>
            <a href="#">品牌资产</a>
          </div>
          <div class="footer-col">
            <h5>支持</h5>
            <a href="#">帮助中心</a>
            <a href="#">社区准则</a>
            <a href="#">联系我们</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2024 揽星 AI 游戏中枢. All rights reserved.</p>
        <div class="footer-legal">
          <a href="#">隐私政策</a>
          <a href="#">服务条款</a>
        </div>
      </div>
    </footer>
  </div>

  <!-- Admin Layout (no header/footer) -->
  <router-view v-else />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from './stores/user'
import UserAvatar from './components/UserAvatar.vue'

const route = useRoute()
const userStore = useUserStore()
const currentRoute = computed(() => route.path)
const isAdminLayout = computed(() => route.meta.isAdminLayout)
const logout = () => { userStore.logout(); location.href = '/' }
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Header */
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  height: 64px;
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);
}
.header-inner {
  max-width: 1280px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--margin-desktop);
}
.header-left {
  display: flex;
  align-items: center;
  gap: 40px;
}
.logo {
  font-size: 18px;
  font-weight: 700;
  color: var(--on-surface);
  text-decoration: none;
  white-space: nowrap;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 32px;
  height: 100%;
}
.nav-item {
  text-decoration: none;
  font-size: 12px;
  font-weight: 500;
  color: var(--on-surface-variant);
  transition: color var(--transition-standard);
  padding: 21px 0;
  border-bottom: 2px solid transparent;
}
.nav-item:hover {
  color: var(--primary);
}
.nav-item.active {
  color: var(--primary);
  font-weight: 700;
  border-bottom-color: var(--primary);
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.username {
  color: var(--on-surface-variant);
  font-size: 14px;
}
.btn-logout {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 16px;
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  background: transparent;
  color: var(--on-surface-variant);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-logout:hover {
  border-color: var(--error);
  color: var(--error);
  background: var(--error-container);
}
.btn-login {
  padding: 8px 20px;
  border: 1px solid var(--primary);
  border-radius: var(--radius-default);
  color: var(--primary);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  transition: all var(--transition-standard);
}
.btn-login:hover {
  background: rgba(17, 76, 225, 0.05);
}
.btn-register {
  padding: 8px 20px;
  border: none;
  border-radius: var(--radius-default);
  background: var(--primary);
  color: var(--on-primary);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  transition: all var(--transition-standard);
}
.btn-register:hover {
  background: var(--primary-container);
}

/* Main */
.app-main {
  margin-top: 64px;
  flex: 1;
  padding: var(--stack-lg) var(--margin-desktop);
  max-width: 1280px;
  margin-left: auto;
  margin-right: auto;
  width: 100%;
}

/* Footer */
.app-footer {
  background: var(--surface);
  border-top: 1px solid var(--outline-variant);
  padding: 48px var(--margin-desktop) 0;
  margin-top: auto;
}
.footer-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  gap: 48px;
}
.footer-brand {
  max-width: 360px;
}
.footer-brand h4 {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 16px;
}
.footer-brand p {
  color: var(--on-surface-variant);
  font-size: 14px;
  line-height: 20px;
}
.footer-links {
  display: flex;
  gap: 48px;
}
.footer-col h5 {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--outline);
  margin-bottom: 16px;
  letter-spacing: 0.05em;
}
.footer-col a {
  display: block;
  color: var(--on-surface-variant);
  text-decoration: none;
  font-size: 14px;
  margin-bottom: 8px;
  transition: color var(--transition-standard);
}
.footer-col a:hover {
  color: var(--primary);
}
.footer-bottom {
  max-width: 1280px;
  margin: 48px auto 0;
  padding-top: 24px;
  border-top: 1px solid var(--outline-variant);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 24px;
}
.footer-bottom p {
  font-size: 12px;
  color: var(--outline);
}
.footer-legal {
  display: flex;
  gap: 24px;
}
.footer-legal a {
  font-size: 12px;
  color: var(--outline);
  text-decoration: none;
  transition: color var(--transition-standard);
}
.footer-legal a:hover {
  color: var(--primary);
}

/* Responsive */
@media (max-width: 768px) {
  .nav-links { display: none; }
  .header-left { gap: 16px; }
  .footer-inner { flex-direction: column; gap: 32px; }
  .footer-bottom { flex-direction: column; gap: 12px; text-align: center; }
}
</style>
