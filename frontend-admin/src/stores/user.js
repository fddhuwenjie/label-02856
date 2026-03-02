import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const user = ref(JSON.parse(localStorage.getItem('admin_user') || 'null'))
  const token = ref(localStorage.getItem('admin_token') || '')

  const setUser = (u, t) => {
    user.value = u
    token.value = t
    localStorage.setItem('admin_user', JSON.stringify(u))
    localStorage.setItem('admin_token', t)
  }

  const logout = () => {
    user.value = null
    token.value = ''
    localStorage.removeItem('admin_user')
    localStorage.removeItem('admin_token')
  }

  return { user, token, setUser, logout }
})
