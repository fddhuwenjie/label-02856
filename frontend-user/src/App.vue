<template>
  <div class="app">
    <nav class="navbar">
      <div class="nav-container">
        <router-link to="/" class="logo">
          <span class="logo-icon">♪</span>
          <span class="logo-text">MusicRate</span>
        </router-link>
        <div class="nav-links">
          <router-link to="/" class="nav-link">发现音乐</router-link>
          <router-link v-if="userStore.user" to="/my-ratings" class="nav-link">我的评分</router-link>
        </div>
        <div class="nav-actions">
          <template v-if="userStore.user">
            <div class="user-avatar">{{ userStore.user.username.charAt(0).toUpperCase() }}</div>
            <span class="username">{{ userStore.user.username }}</span>
            <button class="btn-ghost" @click="logout">退出</button>
          </template>
          <template v-else>
            <button class="btn-ghost" @click="showLogin = true">登录</button>
            <button class="btn-primary" @click="showRegister = true">注册</button>
          </template>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <router-view />
    </main>

    <footer class="footer">
      <p>© 2024 MusicRate. 发现好音乐，分享你的品味。</p>
    </footer>

    <!-- 登录弹窗 -->
    <div v-if="showLogin" class="modal-overlay" @click.self="showLogin = false">
      <div class="modal">
        <button class="modal-close" @click="showLogin = false">×</button>
        <h2>欢迎回来</h2>
        <p class="modal-subtitle">登录以继续探索音乐世界</p>
        <form @submit.prevent="handleLogin" class="form">
          <div class="form-group">
            <label>用户名</label>
            <input v-model="loginForm.username" type="text" placeholder="请输入用户名" @blur="validateLoginUsername" />
            <span v-if="loginErrors.username" class="error-text">{{ loginErrors.username }}</span>
          </div>
          <div class="form-group">
            <label>密码</label>
            <input v-model="loginForm.password" type="password" placeholder="请输入密码" @blur="validateLoginPassword" />
            <span v-if="loginErrors.password" class="error-text">{{ loginErrors.password }}</span>
          </div>
          <button type="submit" class="btn-primary btn-block" :disabled="loginLoading">
            {{ loginLoading ? '登录中...' : '登录' }}
          </button>
        </form>
        <p class="modal-footer">还没有账号？<a @click="showLogin = false; showRegister = true">立即注册</a></p>
      </div>
    </div>

    <!-- 注册弹窗 -->
    <div v-if="showRegister" class="modal-overlay" @click.self="showRegister = false">
      <div class="modal">
        <button class="modal-close" @click="showRegister = false">×</button>
        <h2>创建账号</h2>
        <p class="modal-subtitle">加入我们，开始你的音乐之旅</p>
        <form @submit.prevent="handleRegister" class="form">
          <div class="form-group">
            <label>用户名</label>
            <input v-model="registerForm.username" type="text" placeholder="2-20个字符" @blur="validateRegUsername" />
            <span v-if="registerErrors.username" class="error-text">{{ registerErrors.username }}</span>
          </div>
          <div class="form-group">
            <label>密码</label>
            <input v-model="registerForm.password" type="password" placeholder="至少6个字符" @input="validateRegPassword" />
            <div v-if="registerForm.password" class="password-strength">
              <div class="strength-bar">
                <div class="strength-fill" :style="{ width: passwordStrength.percent + '%' }" :class="passwordStrength.level"></div>
              </div>
              <span class="strength-text" :class="passwordStrength.level">{{ passwordStrength.text }}</span>
            </div>
            <span v-if="registerErrors.password" class="error-text">{{ registerErrors.password }}</span>
          </div>
          <div class="form-group">
            <label>确认密码</label>
            <input v-model="registerForm.confirmPassword" type="password" placeholder="再次输入密码" @blur="validateConfirmPassword" />
            <span v-if="registerErrors.confirmPassword" class="error-text">{{ registerErrors.confirmPassword }}</span>
          </div>
          <button type="submit" class="btn-primary btn-block" :disabled="registerLoading || !isRegisterValid">
            {{ registerLoading ? '注册中...' : '注册' }}
          </button>
        </form>
        <p class="modal-footer">已有账号？<a @click="showRegister = false; showLogin = true">立即登录</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from './stores/user'
import api from './api'

const userStore = useUserStore()
const showLogin = ref(false)
const showRegister = ref(false)
const loginLoading = ref(false)
const registerLoading = ref(false)

const loginForm = ref({ username: '', password: '' })
const registerForm = ref({ username: '', password: '', confirmPassword: '' })
const loginErrors = ref({ username: '', password: '' })
const registerErrors = ref({ username: '', password: '', confirmPassword: '' })

// 验证规则
const validateUsername = (username) => {
  if (!username) return '请输入用户名'
  if (username.length < 2) return '用户名至少2个字符'
  if (username.length > 20) return '用户名最多20个字符'
  if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username)) return '用户名只能包含字母、数字、下划线和中文'
  return ''
}

const validatePassword = (password) => {
  if (!password) return '请输入密码'
  if (password.length < 6) return '密码至少6个字符'
  if (password.length > 100) return '密码最多100个字符'
  return ''
}

// 密码强度计算
const passwordStrength = computed(() => {
  const pwd = registerForm.value.password
  if (!pwd) return { percent: 0, level: '', text: '' }
  
  let score = 0
  if (pwd.length >= 6) score += 20
  if (pwd.length >= 10) score += 20
  if (/[a-z]/.test(pwd)) score += 15
  if (/[A-Z]/.test(pwd)) score += 15
  if (/[0-9]/.test(pwd)) score += 15
  if (/[^a-zA-Z0-9]/.test(pwd)) score += 15
  
  if (score < 40) return { percent: score, level: 'weak', text: '弱' }
  if (score < 70) return { percent: score, level: 'medium', text: '中' }
  return { percent: score, level: 'strong', text: '强' }
})

// 登录表单验证
const validateLoginUsername = () => {
  loginErrors.value.username = loginForm.value.username ? '' : '请输入用户名'
}

const validateLoginPassword = () => {
  loginErrors.value.password = loginForm.value.password ? '' : '请输入密码'
}

// 注册表单验证
const validateRegUsername = () => {
  registerErrors.value.username = validateUsername(registerForm.value.username)
}

const validateRegPassword = () => {
  registerErrors.value.password = validatePassword(registerForm.value.password)
  if (registerForm.value.confirmPassword) validateConfirmPassword()
}

const validateConfirmPassword = () => {
  if (!registerForm.value.confirmPassword) {
    registerErrors.value.confirmPassword = '请确认密码'
  } else if (registerForm.value.password !== registerForm.value.confirmPassword) {
    registerErrors.value.confirmPassword = '两次密码不一致'
  } else {
    registerErrors.value.confirmPassword = ''
  }
}

// 注册表单是否有效 - 降低密码强度要求，只要密码长度>=6即可
const isRegisterValid = computed(() => {
  return registerForm.value.username &&
    registerForm.value.password &&
    registerForm.value.confirmPassword &&
    registerForm.value.password.length >= 6 &&
    registerForm.value.password === registerForm.value.confirmPassword
})

const handleLogin = async () => {
  validateLoginUsername()
  validateLoginPassword()
  if (loginErrors.value.username || loginErrors.value.password) return
  
  loginLoading.value = true
  try {
    const { data } = await api.post('/api/auth/login', loginForm.value)
    userStore.setUser(data.user, data.token)
    showLogin.value = false
    loginForm.value = { username: '', password: '' }
    ElMessage.success('登录成功，欢迎回来！')
  } catch (e) {
    // 错误已在 api 拦截器中处理
  } finally {
    loginLoading.value = false
  }
}

const handleRegister = async () => {
  validateRegUsername()
  validateRegPassword()
  validateConfirmPassword()
  
  // 检查是否有验证错误
  if (registerErrors.value.username || registerErrors.value.password || registerErrors.value.confirmPassword) {
    return
  }
  
  registerLoading.value = true
  try {
    const { data } = await api.post('/api/auth/register', {
      username: registerForm.value.username,
      password: registerForm.value.password
    })
    userStore.setUser(data.user, data.token)
    showRegister.value = false
    registerForm.value = { username: '', password: '', confirmPassword: '' }
    registerErrors.value = { username: '', password: '', confirmPassword: '' }
    ElMessage.success('注册成功，欢迎加入！')
  } catch (e) {
    // API拦截器会显示错误消息，这里额外处理用户名重复的情况
    if (e.message && e.message.includes('已存在')) {
      registerErrors.value.username = e.message
    }
  } finally {
    registerLoading.value = false
  }
}

const logout = () => {
  userStore.logout()
  ElMessage.success('已退出登录，期待您的再次访问')
}
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

:root {
  --primary: #6366f1;
  --primary-dark: #4f46e5;
  --bg: #0f0f0f;
  --bg-card: #1a1a1a;
  --bg-hover: #252525;
  --text: #ffffff;
  --text-secondary: #a1a1aa;
  --border: #2a2a2a;
  --error: #ef4444;
  --success: #22c55e;
  --warning: #f59e0b;
  --radius: 12px;
  --shadow: 0 4px 24px rgba(0,0,0,0.4);
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
}

.app { min-height: 100vh; display: flex; flex-direction: column; }

/* Navbar */
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(15,15,15,0.8);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text);
}

.logo-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--primary), #a855f7);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.logo-text { font-size: 20px; font-weight: 700; }

.nav-links { display: flex; gap: 32px; }

.nav-link {
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.nav-link:hover, .nav-link.router-link-active { color: var(--text); }

.nav-actions { display: flex; align-items: center; gap: 16px; }

.user-avatar {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, var(--primary), #a855f7);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.username { font-weight: 500; }

/* Buttons */
.btn-primary {
  background: var(--primary);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover:not(:disabled) { background: var(--primary-dark); transform: translateY(-1px); }

.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-ghost {
  background: transparent;
  color: var(--text-secondary);
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-ghost:hover { color: var(--text); background: var(--bg-hover); }

.btn-block { width: 100%; }

/* Main Content */
.main-content { flex: 1; max-width: 1400px; margin: 0 auto; padding: 40px 24px; width: 100%; }

/* Footer */
.footer {
  border-top: 1px solid var(--border);
  padding: 24px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 420px;
  position: relative;
  border: 1px solid var(--border);
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 24px;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  transition: all 0.2s;
}

.modal-close:hover { background: var(--bg-hover); color: var(--text); }

.modal h2 { font-size: 24px; margin-bottom: 8px; }

.modal-subtitle { color: var(--text-secondary); margin-bottom: 32px; }

.modal-footer { text-align: center; margin-top: 24px; color: var(--text-secondary); font-size: 14px; }

.modal-footer a { color: var(--primary); cursor: pointer; }

/* Form */
.form { display: flex; flex-direction: column; gap: 20px; }

.form-group { display: flex; flex-direction: column; gap: 8px; }

.form-group label { font-size: 14px; font-weight: 500; color: var(--text-secondary); }

.form-group input {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 16px;
  color: var(--text);
  font-size: 15px;
  transition: all 0.2s;
}

.form-group input:focus { outline: none; border-color: var(--primary); }

.form-group input::placeholder { color: #52525b; }

.error-text { color: var(--error); font-size: 12px; }

/* Password Strength */
.password-strength { display: flex; align-items: center; gap: 8px; }

.strength-bar {
  flex: 1;
  height: 4px;
  background: var(--border);
  border-radius: 2px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  transition: width 0.3s, background 0.3s;
}

.strength-fill.weak { background: var(--error); }
.strength-fill.medium { background: var(--warning); }
.strength-fill.strong { background: var(--success); }

.strength-text { font-size: 12px; min-width: 20px; }
.strength-text.weak { color: var(--error); }
.strength-text.medium { color: var(--warning); }
.strength-text.strong { color: var(--success); }
</style>
