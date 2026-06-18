import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const routes = [
  { path: '/', name: 'Home', component: () => import('../views/Home.vue') },
  { path: '/game/:id', name: 'GameDetail', component: () => import('../views/GameDetail.vue') },
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue') },
  { path: '/register', name: 'Register', component: () => import('../views/Register.vue') },
  { path: '/profile', name: 'Profile', component: () => import('../views/Profile.vue'), meta: { requiresAuth: true } },
  { path: '/leaderboard', name: 'Leaderboard', component: () => import('../views/Leaderboard.vue') },
  { path: '/community', name: 'Community', component: () => import('../views/Community.vue') },
  { path: '/workshop', name: 'Workshop', component: () => import('../views/Workshop.vue') },
  {
    path: '/admin',
    component: () => import('../views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true, isAdminLayout: true },
    children: [
      { path: '', name: 'AdminDashboard', component: () => import('../views/admin/AdminDashboard.vue') },
      { path: 'games', name: 'AdminGames', component: () => import('../views/admin/AdminGames.vue') },
      { path: 'comments', name: 'AdminComments', component: () => import('../views/admin/AdminComments.vue') },
      { path: 'community', name: 'AdminCommunity', component: () => import('../views/admin/AdminCommunity.vue') },
      { path: 'workshop', name: 'AdminWorkshop', component: () => import('../views/admin/AdminWorkshop.vue') }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (to.meta.requiresAdmin && !userStore.isAdmin) {
    next({ name: 'Home' })
  } else {
    next()
  }
})

export default router
