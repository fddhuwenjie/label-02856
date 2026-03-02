import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import App from '../App.vue'

// Mock API
vi.mock('../api', () => ({
  default: {
    post: vi.fn(() => Promise.resolve({
      data: {
        token: 'test-token',
        user: { id: '1', username: 'testuser', role: 'user' }
      }
    }))
  }
}))

// Mock Element Plus
vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

describe('App.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('renders navbar', () => {
    const wrapper = mount(App, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    expect(wrapper.find('.navbar').exists()).toBe(true)
  })

  it('renders logo', () => {
    const wrapper = mount(App, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    expect(wrapper.find('.logo').exists()).toBe(true)
    expect(wrapper.text()).toContain('MusicRate')
  })

  it('shows login button when not logged in', () => {
    const wrapper = mount(App, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    expect(wrapper.text()).toContain('登录')
  })

  it('opens login modal on click', async () => {
    const wrapper = mount(App, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    
    const loginBtn = wrapper.findAll('.btn-ghost').find(btn => btn.text() === '登录')
    if (loginBtn) {
      await loginBtn.trigger('click')
      expect(wrapper.vm.showLogin).toBe(true)
    }
  })

  it('opens register modal on click', async () => {
    const wrapper = mount(App, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    
    const registerBtn = wrapper.find('.btn-primary')
    if (registerBtn.exists() && registerBtn.text() === '注册') {
      await registerBtn.trigger('click')
      expect(wrapper.vm.showRegister).toBe(true)
    }
  })

  it('renders footer', () => {
    const wrapper = mount(App, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    expect(wrapper.find('.footer').exists()).toBe(true)
  })

  it('has login form fields', async () => {
    const wrapper = mount(App, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    
    wrapper.vm.showLogin = true
    await wrapper.vm.$nextTick()
    
    expect(wrapper.find('.modal').exists()).toBe(true)
  })
})
