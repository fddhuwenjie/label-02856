import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Dashboard from '../views/Dashboard.vue'

// Mock API
vi.mock('../api', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({
      data: {
        musicCount: 50,
        userCount: 100,
        ratingCount: 500,
        topRated: [
          { id: '1', title: '晴天', artist: '周杰伦', avg_score: 4.8, rating_count: 50 }
        ]
      }
    }))
  }
}))

describe('Dashboard.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders page title', () => {
    const wrapper = mount(Dashboard)
    expect(wrapper.find('.page-header h1').text()).toBe('数据概览')
  })

  it('loads stats on mount', async () => {
    const wrapper = mount(Dashboard)
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    
    expect(wrapper.vm.stats).not.toBeNull()
  })

  it('displays stat cards', async () => {
    const wrapper = mount(Dashboard)
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    await wrapper.vm.$nextTick()
    
    const cards = wrapper.findAll('.stat-card')
    expect(cards.length).toBe(3)
  })

  it('shows top rated section', async () => {
    const wrapper = mount(Dashboard)
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    await wrapper.vm.$nextTick()
    
    expect(wrapper.find('.top-rated').exists()).toBe(true)
  })
})
