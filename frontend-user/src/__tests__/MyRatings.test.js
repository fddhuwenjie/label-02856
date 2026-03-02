import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import MyRatings from '../views/MyRatings.vue'

// Mock API
vi.mock('../api', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({
      data: {
        data: [
          { id: '1', music_id: 'm1', music_title: '晴天', artist: '周杰伦', score: 5, comment: '经典', created_at: '2024-01-01' },
          { id: '2', music_id: 'm2', music_title: '稻香', artist: '周杰伦', score: 4, comment: '好听', created_at: '2024-01-02' }
        ]
      }
    }))
  }
}))

// Mock router
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() })
}))

describe('MyRatings.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders page title', () => {
    const wrapper = mount(MyRatings, {
      global: {
        stubs: ['router-link']
      }
    })
    expect(wrapper.find('.page-header h1').text()).toBe('我的评分')
  })

  it('loads ratings on mount', async () => {
    const wrapper = mount(MyRatings, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    
    expect(wrapper.vm.ratings.length).toBe(2)
  })

  it('displays rating cards', async () => {
    const wrapper = mount(MyRatings, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    await wrapper.vm.$nextTick()
    
    const cards = wrapper.findAll('.rating-card')
    expect(cards.length).toBe(2)
  })

  it('shows empty state when no ratings', async () => {
    vi.mocked(await import('../api')).default.get.mockResolvedValueOnce({
      data: { data: [] }
    })
    
    const wrapper = mount(MyRatings, {
      global: {
        stubs: ['router-link']
      }
    })
    
    wrapper.vm.ratings = []
    await wrapper.vm.$nextTick()
    
    expect(wrapper.find('.empty-state').exists()).toBe(true)
  })

  it('formats date correctly', () => {
    const wrapper = mount(MyRatings, {
      global: {
        stubs: ['router-link']
      }
    })
    
    const formatted = wrapper.vm.formatDate('2024-01-15T10:30:00Z')
    expect(formatted).toContain('2024')
  })

  it('renders star ratings', async () => {
    const wrapper = mount(MyRatings, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    await wrapper.vm.$nextTick()
    
    const stars = wrapper.findAll('.stars')
    expect(stars.length).toBeGreaterThan(0)
  })
})
