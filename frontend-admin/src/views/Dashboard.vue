<template>
  <div class="dashboard">
    <div class="page-header">
      <h1>数据概览</h1>
      <p>系统运行状态一览</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>

    <template v-else>
      <!-- Stats Cards -->
      <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon music">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.musicCount }}</span>
          <span class="stat-label">音乐总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon users">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.userCount }}</span>
          <span class="stat-label">用户总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon ratings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.ratingCount }}</span>
          <span class="stat-label">评分总数</span>
        </div>
      </div>
    </div>

    <!-- Top Rated -->
    <div class="section-card">
      <div class="section-header">
        <h2>热门音乐</h2>
        <span class="badge">Top 5</span>
      </div>
      <div class="top-list">
        <div v-for="(item, index) in stats.topRated" :key="item.id" class="top-item">
          <span class="rank" :class="{ gold: index === 0, silver: index === 1, bronze: index === 2 }">{{ index + 1 }}</span>
          <div class="item-cover">{{ item.title.charAt(0) }}</div>
          <div class="item-info">
            <span class="item-title">{{ item.title }}</span>
            <span class="item-artist">{{ item.artist }}</span>
          </div>
          <div class="item-stats">
            <div class="rating-stars">
              <span v-for="i in 5" :key="i" :class="['star', { filled: i <= Math.round(item.avg_score) }]">★</span>
            </div>
            <span class="rating-score">{{ item.avg_score?.toFixed(1) }}</span>
          </div>
          <span class="rating-count">{{ item.rating_count }} 评分</span>
        </div>
        <div v-if="stats.topRated?.length === 0" class="empty-state">
          <p>暂无评分数据</p>
        </div>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const stats = ref({ musicCount: 0, userCount: 0, ratingCount: 0, topRated: [] })
const loading = ref(true)

const fetchStats = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/api/stats')
    stats.value = data
  } catch (e) {
    console.error('Failed to fetch stats:', e)
  } finally {
    loading.value = false
  }
}

onMounted(fetchStats)
</script>

<style scoped>
.page-header { margin-bottom: 32px; }

.page-header h1 { font-size: 28px; font-weight: 700; margin-bottom: 4px; }

.page-header p { color: var(--text-secondary); }

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  border: 1px solid var(--border);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon svg { width: 28px; height: 28px; }

.stat-icon.music { background: rgba(99, 102, 241, 0.1); color: #6366f1; }
.stat-icon.users { background: rgba(34, 197, 94, 0.1); color: #22c55e; }
.stat-icon.ratings { background: rgba(251, 191, 36, 0.1); color: #fbbf24; }

.stat-info { display: flex; flex-direction: column; }

.stat-value { font-size: 32px; font-weight: 700; line-height: 1; }

.stat-label { color: var(--text-secondary); font-size: 14px; margin-top: 4px; }

/* Section Card */
.section-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--border);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.section-header h2 { font-size: 18px; font-weight: 600; }

.badge {
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

/* Top List */
.top-list { display: flex; flex-direction: column; gap: 12px; }

.top-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--bg);
  border-radius: 12px;
  transition: all 0.2s;
}

.top-item:hover { background: var(--bg-hover); }

.rank {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  background: var(--bg-card);
  color: var(--text-secondary);
}

.rank.gold { background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #000; }
.rank.silver { background: linear-gradient(135deg, #d1d5db, #9ca3af); color: #000; }
.rank.bronze { background: linear-gradient(135deg, #d97706, #b45309); color: #fff; }

.item-cover {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #1e1e2e, #2d2d3d);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  color: rgba(255,255,255,0.1);
}

.item-info { flex: 1; display: flex; flex-direction: column; }

.item-title { font-weight: 600; }

.item-artist { font-size: 13px; color: var(--text-secondary); }

.item-stats { display: flex; align-items: center; gap: 8px; }

.rating-stars { display: flex; gap: 2px; }

.star { font-size: 14px; color: #3f3f46; }

.star.filled { color: #fbbf24; }

.rating-score { font-weight: 700; font-size: 15px; }

.rating-count {
  font-size: 13px;
  color: var(--text-secondary);
  min-width: 60px;
  text-align: right;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: var(--text-secondary);
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-secondary);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  margin: 0 auto 16px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
