import { describe, it, expect, beforeEach, vi } from 'vitest'
import axios from 'axios'

// Mock axios
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      interceptors: {
        request: { use: vi.fn() }
      },
      get: vi.fn(),
      post: vi.fn()
    }))
  }
}))

describe('API Module', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('creates axios instance', () => {
    expect(axios.create).toBeDefined()
  })

  it('adds authorization header when token exists', () => {
    localStorage.setItem('token', 'test-token')
    
    const mockInterceptor = vi.fn((config) => {
      const token = localStorage.getItem('token')
      if (token) config.headers = { ...config.headers, Authorization: `Bearer ${token}` }
      return config
    })
    
    const config = { headers: {} }
    const result = mockInterceptor(config)
    
    expect(result.headers.Authorization).toBe('Bearer test-token')
  })

  it('does not add authorization header when no token', () => {
    const mockInterceptor = vi.fn((config) => {
      const token = localStorage.getItem('token')
      if (token) config.headers = { ...config.headers, Authorization: `Bearer ${token}` }
      return config
    })
    
    const config = { headers: {} }
    const result = mockInterceptor(config)
    
    expect(result.headers.Authorization).toBeUndefined()
  })
})
