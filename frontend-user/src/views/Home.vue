<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <h1>发现<span class="gradient-text">好音乐</span></h1>
      <p>探索、评分、分享你喜爱的音乐</p>
    </section>

    <!-- Search Section -->
    <section class="search-section">
      <div class="search-box">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input v-model="search" type="text" placeholder="搜索歌曲、歌手..." @keyup.enter="fetchMusic" />
        <button class="search-btn" @click="fetchMusic">搜索</button>
      </div>
      <div class="filter-tags">
        <button :class="['tag', { active: !genre }]" @click="genre = ''; fetchMusic()">全部</button>
        <button v-for="g in genres" :key="g" :class="['tag', { active: genre === g }]" @click="genre = g; fetchMusic()">{{ g }}</button>
      </div>
    </section>

    <!-- Music Grid -->
    <section class="music-section">
      <div class="section-header">
        <h2>{{ genre || '全部音乐' }}</h2>
        <span class="count">{{ total }} 首</span>
      </div>
      <div v-if="!loading && musicList.length > 0" class="music-grid">
        <div v-for="item in musicList" :key="item.id" class="music-card" @click="$router.push(`/music/${item.id}`)">
          <div class="card-cover">
            <img v-if="item.cover_url" :src="item.cover_url" :alt="item.title" class="cover-image" @error="item.cover_url = ''" />
            <div v-else class="cover-placeholder">
              <span>{{ item.title.charAt(0) }}</span>
            </div>
          </div>
          <div class="card-info">
            <h3>{{ item.title }}</h3>
            <p class="artist">{{ item.artist }}</p>
            <div class="card-meta">
              <span class="album">{{ item.album }}</span>
              <span class="year">{{ item.year }}</span>
            </div>
            <span class="genre-tag">{{ item.genre }}</span>
          </div>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="musicList.length === 0" class="empty-state">
        <div class="empty-icon">🎵</div>
        <p>暂无音乐数据</p>
      </div>

      <!-- Pagination -->
      <div v-if="total > limit" class="pagination">
        <button class="page-btn" :disabled="page === 1" @click="page--; fetchMusic()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <span class="page-info">{{ page }} / {{ Math.ceil(total / limit) }}</span>
        <button class="page-btn" :disabled="page >= Math.ceil(total / limit)" @click="page++; fetchMusic()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const musicList = ref([])
const genres = ref([])
const search = ref('')
const genre = ref('')
const page = ref(1)
const limit = ref(12)
const total = ref(0)
const loading = ref(true)

const fetchMusic = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/api/music', { params: { search: search.value, genre: genre.value, page: page.value, limit: limit.value } })
    musicList.value = data.data
    total.value = data.total
  } catch (e) {
    console.error('Failed to fetch music:', e)
  } finally {
    loading.value = false
  }
}

const fetchGenres = async () => {
  try {
    const { data } = await api.get('/api/genres')
    genres.value = data
  } catch (e) {
    console.error('Failed to fetch genres:', e)
  }
}

onMounted(() => { fetchMusic(); fetchGenres() })
</script>

<style scoped>
.hero {
  text-align: center;
  padding: 60px 0 40px;
}

.hero h1 {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 16px;
}

.gradient-text {
  background: linear-gradient(135deg, #6366f1, #a855f7, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero p {
  color: var(--text-secondary);
  font-size: 18px;
}

/* Search */
.search-section {
  margin-bottom: 48px;
}

.search-box {
  position: relative;
  max-width: 600px;
  margin: 0 auto 24px;
}

.search-icon {
  position: absolute;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: var(--text-secondary);
}

.search-box input {
  width: 100%;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px 100px 16px 52px;
  font-size: 16px;
  color: var(--text);
  transition: all 0.3s;
}

.search-box input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.search-box input::placeholder { color: #52525b; }

.search-btn {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  background: var(--primary);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.search-btn:hover {
  background: var(--primary-dark);
}

.filter-tags {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
}

.tag {
  background: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.tag:hover { border-color: var(--primary); color: var(--text); }

.tag.active {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

/* Section Header */
.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.section-header h2 { font-size: 24px; font-weight: 600; }

.count {
  background: var(--bg-card);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  color: var(--text-secondary);
}

/* Music Grid */
.music-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
}

.music-card {
  background: var(--bg-card);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.music-card:hover {
  transform: translateY(-4px);
  border-color: var(--border);
  box-shadow: var(--shadow);
}

.card-cover {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1e1e2e, #2d2d3d);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-placeholder span {
  font-size: 64px;
  font-weight: 700;
  color: rgba(255,255,255,0.1);
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-info { padding: 16px; }

.card-info h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.artist {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 8px;
}

.card-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #52525b;
  margin-bottom: 12px;
}

.genre-tag {
  display: inline-block;
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-secondary);
}

.empty-icon { font-size: 64px; margin-bottom: 16px; opacity: 0.5; }

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 48px;
}

.page-btn {
  width: 44px;
  height: 44px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text);
}

.page-btn:hover:not(:disabled) { border-color: var(--primary); }

.page-btn:disabled { opacity: 0.3; cursor: not-allowed; }

.page-btn svg { width: 20px; height: 20px; }

.page-info { font-weight: 500; color: var(--text-secondary); }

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
