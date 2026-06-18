<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-logo">
          <span class="material-symbols-outlined">sports_esports</span>
        </div>
        <h2>登录</h2>
        <p class="auth-subtitle">欢迎回到揽星 AI 游戏中枢</p>
      </div>
      <div class="auth-form">
        <div class="form-group">
          <label>用户名</label>
          <div class="input-wrapper">
            <span class="material-symbols-outlined">person</span>
            <input v-model="form.username" type="text" placeholder="请输入用户名" @keyup.enter="login" />
          </div>
        </div>
        <div class="form-group">
          <label>密码</label>
          <div class="input-wrapper">
            <span class="material-symbols-outlined">lock</span>
            <input v-model="form.password" type="password" placeholder="请输入密码" @keyup.enter="login" />
          </div>
        </div>
        <button class="btn-primary" @click="login">登录</button>
      </div>
      <div class="auth-footer">
        <p>没有账号？<router-link to="/register">去注册</router-link></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const form = ref({ username: '', password: '' })

const login = async () => {
  try {
    await userStore.login(form.value)
    ElMessage.success('登录成功')
    router.push(route.query.redirect || '/')
  } catch (e) { ElMessage.error('登录失败') }
}
</script>

<style scoped>
.auth-page {
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px var(--margin-desktop);
}
.auth-card {
  width: 100%;
  max-width: 420px;
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
  box-shadow: var(--shadow-resting);
  padding: 40px;
}
.auth-header {
  text-align: center;
  margin-bottom: 32px;
}
.auth-logo {
  width: 64px;
  height: 64px;
  background: var(--primary-container);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.auth-logo .material-symbols-outlined {
  font-size: 32px;
  color: var(--on-primary-container);
}
.auth-header h2 {
  font-size: 24px;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 8px;
}
.auth-subtitle {
  font-size: 14px;
  color: var(--on-surface-variant);
}
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--on-surface-variant);
  margin-bottom: 8px;
}
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.input-wrapper .material-symbols-outlined {
  position: absolute;
  left: 12px;
  color: var(--outline);
  font-size: 20px;
}
.input-wrapper input {
  width: 100%;
  padding: 12px 16px 12px 44px;
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  font-size: 14px;
  color: var(--on-surface);
  outline: none;
  transition: all var(--transition-standard);
}
.input-wrapper input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(17, 76, 225, 0.15);
}
.input-wrapper input::placeholder {
  color: var(--outline);
}
.btn-primary {
  width: 100%;
  padding: 12px;
  background: var(--primary);
  color: var(--on-primary);
  border: none;
  border-radius: var(--radius-default);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-primary:hover {
  background: var(--primary-container);
}
.btn-primary:active {
  transform: scale(0.98);
}
.auth-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 14px;
  color: var(--on-surface-variant);
}
.auth-footer a {
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
}
.auth-footer a:hover {
  text-decoration: underline;
}
</style>
