import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Home from '../views/Home.vue'

// Mock API
vi.mock('../api', () => ({
  default: {
    get: vi.fn((url) => {
      if (url === '/api/music') {
        return Promise.resolve({
          data: {
            data: [
              { id: '1', title: '晴天', artist: '周杰伦', album: '叶惠美', genre: '流行', year: 2003 },
              { id: '2', title: '稻香', artist: '周杰伦', album: '魔杰座', genre: '流行', year: 2008 }
            ],
            total: 2,
            page: 1,
            limit: 12
          }
        })
      }
      if (url === '/api/genres') {
        return Promise.resolve({ data: ['流行', '摇滚', '中国风'] })
      }
      return Promise.resolve({ data: {} })
    })
  }
}))

describe('Home.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders hero section', () => {
    const wrapper = mount(Home, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    expect(wrapper.find('.hero h1').exists()).toBe(true)
    expect(wrapper.text()).toContain('发现')
  })

  it('renders search box', () => {
    const wrapper = mount(Home, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    expect(wrapper.find('.search-box input').exists()).toBe(true)
    expect(wrapper.find('.search-btn').exists()).toBe(true)
  })

  it('loads music list on mount', async () => {
    const wrapper = mount(Home, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    
    expect(wrapper.vm.musicList.length).toBeGreaterThan(0)
  })

  it('loads genres on mount', async () => {
    const wrapper = mount(Home, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))
    
    expect(wrapper.vm.genres.length).toBeGreaterThan(0)
  })

  it('updates search value on input', async () => {
    const wrapper = mount(Home, {
      global: {
        stubs: ['router-link', 'router-view']
      }
    })
    
    const input = wrapper.find('.search-box input')
    await input.setValue('周杰伦')
    
    expect(wrapper.vm.search).toBe('周杰伦')
  })
})
