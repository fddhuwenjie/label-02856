import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '../stores/user'

describe('User Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('initializes with null user', () => {
    const store = useUserStore()
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
  })

  it('sets user and token', () => {
    const store = useUserStore()
    const user = { id: '1', username: 'testuser', role: 'user' }
    const token = 'test-token'
    
    store.setUser(user, token)
    
    expect(store.user).toEqual(user)
    expect(store.token).toBe(token)
    expect(localStorage.getItem('user')).toBe(JSON.stringify(user))
    expect(localStorage.getItem('token')).toBe(token)
  })

  it('logs out user', () => {
    const store = useUserStore()
    store.setUser({ id: '1', username: 'test', role: 'user' }, 'token')
    
    store.logout()
    
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
    expect(localStorage.getItem('user')).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('persists user across store instances', () => {
    const store1 = useUserStore()
    const user = { id: '1', username: 'testuser', role: 'user' }
    store1.setUser(user, 'token')
    
    // Simulate new store instance reading from localStorage
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('token', 'token')
    
    setActivePinia(createPinia())
    const store2 = useUserStore()
    
    expect(store2.user).toEqual(user)
    expect(store2.token).toBe('token')
  })
})
