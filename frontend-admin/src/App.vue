<template>
  <div class="app">
    <!-- Login Page -->
    <template v-if="!userStore.user">
      <div class="login-page">
        <!-- Animated Background -->
        <div class="login-bg">
          <div class="gradient-orb orb-1"></div>
          <div class="gradient-orb orb-2"></div>
          <div class="gradient-orb orb-3"></div>
          <div class="grid-overlay"></div>
        </div>

        <!-- Login Container -->
        <div class="login-container">
          <!-- Branding -->
          <div class="login-brand">
            <div class="brand-logo">
              <div class="logo-glow"></div>
              <svg class="logo-svg" viewBox="0 0 48 48" fill="none">
                <rect width="48" height="48" rx="12" fill="url(#logo-gradient)"/>
                <path d="M24 14C18.48 14 14 18.48 14 24C14 29.52 18.48 34 24 34C29.52 34 34 29.52 34 24" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="24" cy="24" r="3" fill="white"/>
                <path d="M34 14V24" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="34" cy="14" r="2" fill="white"/>
                <defs>
                  <linearGradient id="logo-gradient" x1="0" y1="0" x2="48" y2="48">
                    <stop stop-color="#6366f1"/>
                    <stop offset="1" stop-color="#a855f7"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span class="brand-name">MusicRate</span>
            <span class="brand-badge">Admin</span>
          </div>

          <!-- Login Card -->
          <div class="login-card">
            <div class="card-header">
              <h1>欢迎回来</h1>
              <p>登录管理后台以管理音乐和用户数据</p>
            </div>

            <form @submit.prevent="handleLogin" class="login-form">
              <div class="form-group">
                <label>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  用户名
                </label>
                <div class="input-wrapper" :class="{ focused: usernameFocused, error: errors.username }">
                  <input 
                    v-model="loginForm.username" 
                    type="text" 
                    placeholder="admin" 
                    @focus="usernameFocused = true"
                    @blur="usernameFocused = false; validateUsername()"
                    :class="{ 'input-error': errors.username }" 
                  />
                </div>
                <span v-if="errors.username" class="error-text">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-7v2h2v-2h-2zm0-8v6h2V7h-2z"/></svg>
                  {{ errors.username }}
                </span>
              </div>

              <div class="form-group">
                <label>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  密码
                </label>
                <div class="input-wrapper" :class="{ focused: passwordFocused, error: errors.password }">
                  <input 
                    v-model="loginForm.password" 
                    :type="showPassword ? 'text' : 'password'" 
                    placeholder="••••••••" 
                    @focus="passwordFocused = true"
                    @blur="passwordFocused = false; validatePassword()"
                    :class="{ 'input-error': errors.password }" 
                    @keyup.enter="handleLogin" 
                  />
                  <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                    <svg v-if="!showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  </button>
                </div>
                <span v-if="errors.password" class="error-text">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-7v2h2v-2h-2zm0-8v6h2V7h-2z"/></svg>
                  {{ errors.password }}
                </span>
              </div>

              <button type="submit" class="btn-login" :disabled="loading">
                <span v-if="loading" class="btn-loader"></span>
                <span v-else>登录</span>
                <svg v-if="!loading" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </button>

              <div v-if="loginError" class="login-error">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-7v2h2v-2h-2zm0-8v6h2V7h-2z"/></svg>
                {{ loginError }}
              </div>
            </form>

          </div>

          <!-- Footer -->
          <div class="login-footer">
            <span>MusicRate Admin Console</span>
            <span class="divider">·</span>
            <span>音乐评分管理系统</span>
          </div>
        </div>
      </div>
    </template>

    <!-- Dashboard -->
    <template v-else>
      <div class="dashboard-layout">
        <!-- Sidebar -->
        <aside class="sidebar">
          <div class="sidebar-header">
            <div class="sidebar-logo">
              <svg class="sidebar-logo-icon" viewBox="0 0 48 48" fill="none">
                <rect width="48" height="48" rx="12" fill="url(#sidebar-logo-gradient)"/>
                <path d="M24 14C18.48 14 14 18.48 14 24C14 29.52 18.48 34 24 34C29.52 34 34 29.52 34 24" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="24" cy="24" r="3" fill="white"/>
                <path d="M34 14V24" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="34" cy="14" r="2" fill="white"/>
                <defs>
                  <linearGradient id="sidebar-logo-gradient" x1="0" y1="0" x2="48" y2="48">
                    <stop stop-color="#6366f1"/>
                    <stop offset="1" stop-color="#a855f7"/>
                  </linearGradient>
                </defs>
              </svg>
              <span class="sidebar-logo-text">MusicRate</span>
            </div>
          </div>
          <nav class="sidebar-nav">
            <router-link to="/" class="nav-item" :class="{ active: $route.path === '/' }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              数据概览
            </router-link>
            <router-link to="/music" class="nav-item" :class="{ active: $route.path === '/music' }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
              音乐管理
            </router-link>
            <router-link to="/users" class="nav-item" :class="{ active: $route.path === '/users' }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              用户管理
            </router-link>
            <router-link to="/ratings" class="nav-item" :class="{ active: $route.path === '/ratings' }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              评分管理
            </router-link>
          </nav>
          <div class="sidebar-footer">
            <div class="user-info">
              <div class="user-avatar">{{ userStore.user.username.charAt(0).toUpperCase() }}</div>
              <div class="user-details">
                <span class="user-name">{{ userStore.user.username }}</span>
                <span class="user-role">管理员</span>
              </div>
            </div>
            <button class="btn-logout" @click="logout" title="退出登录">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="main-content">
          <router-view />
        </main>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from './stores/user'
import api from './api'

const userStore = useUserStore()
const loginForm = ref({ username: '', password: '' })
const errors = ref({ username: '', password: '' })
const loading = ref(false)
const loginError = ref('')
const showPassword = ref(false)
const usernameFocused = ref(false)
const passwordFocused = ref(false)

const validateUsername = () => {
  if (!loginForm.value.username) {
    errors.value.username = '请输入用户名'
  } else if (loginForm.value.username.length < 2) {
    errors.value.username = '用户名至少2个字符'
  } else {
    errors.value.username = ''
  }
}

const validatePassword = () => {
  if (!loginForm.value.password) {
    errors.value.password = '请输入密码'
  } else if (loginForm.value.password.length < 6) {
    errors.value.password = '密码至少6个字符'
  } else {
    errors.value.password = ''
  }
}

const handleLogin = async () => {
  validateUsername()
  validatePassword()
  
  if (errors.value.username || errors.value.password) return
  
  loading.value = true
  loginError.value = ''
  
  try {
    const { data } = await api.post('/api/auth/login', loginForm.value)
    
    if (data.user.role !== 'admin') {
      loginError.value = '权限不足，仅管理员可登录此后台'
      ElMessage.error('权限不足，仅管理员可登录')
      return
    }
    
    userStore.setUser(data.user, data.token)
    ElMessage.success('登录成功，欢迎回来！')
  } catch (e) {
    loginError.value = e.message || '登录失败，请检查账号密码'
  } finally {
    loading.value = false
  }
}

const logout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
}
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

:root {
  --primary: #6366f1;
  --primary-dark: #4f46e5;
  --bg: #09090b;
  --bg-card: #18181b;
  --bg-sidebar: #0f0f12;
  --bg-hover: #27272a;
  --text: #fafafa;
  --text-secondary: #a1a1aa;
  --border: #27272a;
  --success: #22c55e;
  --warning: #f59e0b;
  --danger: #ef4444;
  --radius: 12px;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.5;
}

/* Login Page */
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.login-bg {
  position: fixed;
  inset: 0;
  background: #050508;
  z-index: 0;
}

.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.5;
  animation: float 20s ease-in-out infinite;
}

.orb-1 {
  width: 600px;
  height: 600px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  top: -200px;
  right: -100px;
  animation-delay: 0s;
}

.orb-2 {
  width: 500px;
  height: 500px;
  background: linear-gradient(135deg, #a855f7, #6366f1);
  bottom: -150px;
  left: -100px;
  animation-delay: -7s;
}

.orb-3 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, #ec4899, #a855f7);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0.3;
  animation-delay: -14s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(30px, -30px) scale(1.05); }
  50% { transform: translate(-20px, 20px) scale(0.95); }
  75% { transform: translate(20px, 30px) scale(1.02); }
}

.grid-overlay {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 60px 60px;
  mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
}

.login-container {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  width: 100%;
  max-width: 440px;
}

/* Branding */
.login-brand {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 48px;
}

.brand-logo {
  position: relative;
}

.logo-glow {
  position: absolute;
  inset: -8px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  border-radius: 16px;
  filter: blur(16px);
  opacity: 0.5;
}

.logo-svg {
  position: relative;
  width: 48px;
  height: 48px;
}

.brand-name {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.brand-badge {
  background: rgba(99, 102, 241, 0.15);
  color: #818cf8;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Login Card */
.login-card {
  width: 100%;
  background: rgba(24, 24, 27, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 
    0 0 0 1px rgba(255,255,255,0.05) inset,
    0 20px 50px -20px rgba(0,0,0,0.5);
}

.card-header {
  text-align: center;
  margin-bottom: 36px;
}

.card-header h1 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #fff 0%, #a1a1aa 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.card-header p {
  color: var(--text-secondary);
  font-size: 15px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.form-group label svg {
  width: 16px;
  height: 16px;
  opacity: 0.7;
}

.input-wrapper {
  position: relative;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.input-wrapper.focused {
  border-color: rgba(99, 102, 241, 0.5);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
}

.input-wrapper.error {
  border-color: rgba(239, 68, 68, 0.5);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.input-wrapper input {
  width: 100%;
  background: transparent;
  border: none;
  padding: 14px 16px;
  color: var(--text);
  font-size: 15px;
  outline: none;
}

.input-wrapper input::placeholder {
  color: #52525b;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.toggle-password:hover {
  color: var(--text);
}

.toggle-password svg {
  width: 18px;
  height: 18px;
}

.error-text {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #f87171;
  font-size: 12px;
}

.error-text svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.btn-login {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  padding: 16px 24px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-top: 8px;
  position: relative;
  overflow: hidden;
}

.btn-login::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #818cf8 0%, #a78bfa 100%);
  opacity: 0;
  transition: opacity 0.3s;
}

.btn-login:hover:not(:disabled)::before {
  opacity: 1;
}

.btn-login span, .btn-login svg {
  position: relative;
  z-index: 1;
}

.btn-login svg {
  width: 18px;
  height: 18px;
  transition: transform 0.3s;
}

.btn-login:hover:not(:disabled) svg {
  transform: translateX(4px);
}

.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-loader {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.login-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #f87171;
  font-size: 14px;
  text-align: center;
  padding: 14px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 10px;
}

.login-error svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.login-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
  color: #52525b;
  font-size: 13px;
}

.login-footer .divider {
  opacity: 0.5;
}

/* Dashboard Layout */
.dashboard-layout {
  display: flex;
  min-height: 100vh;
}

/* Sidebar */
.sidebar {
  width: 260px;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
}

.sidebar-header {
  padding: 24px;
  border-bottom: 1px solid var(--border);
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sidebar-logo-icon {
  width: 36px;
  height: 36px;
}

.sidebar-logo-text {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 10px;
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s;
}

.nav-item svg { width: 20px; height: 20px; }

.nav-item:hover { background: var(--bg-hover); color: var(--text); }

.nav-item.active {
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary);
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-info { display: flex; align-items: center; gap: 12px; }

.user-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--primary), #a855f7);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.user-details { display: flex; flex-direction: column; }

.user-name { font-weight: 600; font-size: 14px; }

.user-role { font-size: 12px; color: var(--text-secondary); }

.btn-logout {
  width: 40px;
  height: 40px;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-logout:hover { background: var(--danger); border-color: var(--danger); color: white; }

.btn-logout svg { width: 18px; height: 18px; }

/* Main Content */
.main-content {
  flex: 1;
  margin-left: 260px;
  padding: 32px;
  background: var(--bg);
}

/* Responsive */
@media (max-width: 480px) {
  .login-container {
    padding: 24px 16px;
  }
  
  .login-brand {
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-bottom: 32px;
  }
  
  .brand-name {
    font-size: 22px;
  }
  
  .login-card {
    padding: 28px 20px;
    border-radius: 16px;
  }
  
  .card-header h1 {
    font-size: 24px;
  }
  
  .card-header p {
    font-size: 14px;
  }
  
  .demo-hint {
    flex-direction: column;
    gap: 6px;
  }
  
  .login-footer {
    flex-direction: column;
    gap: 4px;
  }
  
  .login-footer .divider {
    display: none;
  }
}
</style>
