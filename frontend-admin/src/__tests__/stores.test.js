import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '../stores/user'

describe('Admin User Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('initializes with null user', () => {
    const store = useUserStore()
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
  })

  it('sets admin user and token', () => {
    const store = useUserStore()
    const user = { id: '1', username: 'admin', role: 'admin' }
    const token = 'admin-token'
    
    store.setUser(user, token)
    
    expect(store.user).toEqual(user)
    expect(store.token).toBe(token)
    expect(store.user.role).toBe('admin')
  })

  it('persists to localStorage', () => {
    const store = useUserStore()
    const user = { id: '1', username: 'admin', role: 'admin' }
    
    store.setUser(user, 'token')
    
    expect(localStorage.getItem('user')).toBe(JSON.stringify(user))
    expect(localStorage.getItem('token')).toBe('token')
  })

  it('clears data on logout', () => {
    const store = useUserStore()
    store.setUser({ id: '1', username: 'admin', role: 'admin' }, 'token')
    
    store.logout()
    
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
    expect(localStorage.getItem('user')).toBeNull()
  })
})
