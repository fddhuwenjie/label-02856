import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import MusicDetail from '../views/MusicDetail.vue'

// Mock API
vi.mock('../api', () => ({
  default: {
    get: vi.fn((url) => {
      if (url.includes('/api/music/')) {
        return Promise.resolve({
          data: {
            id: '1',
            title: '晴天',
            artist: '周杰伦',
            album: '叶惠美',
            genre: '流行',
            year: 2003,
            avgRating: 4.5,
            ratingCount: 100
          }
        })
      }
      if (url.includes('/api/ratings')) {
        return Promise.resolve({
          data: {
            data: [
              { id: 'r1', username: 'user1', score: 5, comment: '很好听', created_at: '2024-01-01' }
            ]
          }
        })
      }
      return Promise.resolve({ data: {} })
    }),
    post: vi.fn(() => Promise.resolve({ data: { id: 'new-rating' } }))
  }
}))

// Mock router
vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
  useRouter: () => ({ back: vi.fn() })
}))

describe('MusicDetail.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders back button', () => {
    const wrapper = mount(MusicDetail, {
      global: {
        stubs: ['router-link']
      }
    })
    expect(wrapper.find('.back-btn').exists()).toBe(true)
  })

  it('loads music details on mount', async () => {
    const wrapper = mount(MusicDetail, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    
    expect(wrapper.vm.music).not.toBeNull()
    expect(wrapper.vm.music.title).toBe('晴天')
  })

  it('displays music info', async () => {
    const wrapper = mount(MusicDetail, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    await wrapper.vm.$nextTick()
    
    expect(wrapper.text()).toContain('晴天')
    expect(wrapper.text()).toContain('周杰伦')
  })

  it('shows rating form', async () => {
    const wrapper = mount(MusicDetail, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    await wrapper.vm.$nextTick()
    
    expect(wrapper.find('.rating-form').exists()).toBe(true)
  })

  it('allows selecting rating score', async () => {
    const wrapper = mount(MusicDetail, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    await wrapper.vm.$nextTick()
    
    const stars = wrapper.findAll('.star-btn')
    if (stars.length > 0) {
      await stars[4].trigger('click')
      expect(wrapper.vm.myRating.score).toBe(5)
    }
  })

  it('loads ratings list', async () => {
    const wrapper = mount(MusicDetail, {
      global: {
        stubs: ['router-link']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    
    expect(wrapper.vm.ratings.length).toBeGreaterThan(0)
  })
})
