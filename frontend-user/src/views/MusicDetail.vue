<template>
  <div class="music-detail" v-if="music">
    <!-- Back Button -->
    <button class="back-btn" @click="$router.push('/')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
      返回
    </button>

    <!-- Music Header -->
    <div class="music-header">
      <div class="cover-large">
        <img v-if="music.cover_url" :src="music.cover_url" :alt="music.title" class="cover-image" @error="music.cover_url = ''" />
        <span v-else>{{ music.title.charAt(0) }}</span>
      </div>
      <div class="music-info">
        <span class="genre-badge">{{ music.genre }}</span>
        <h1>{{ music.title }}</h1>
        <p class="artist-name">{{ music.artist }}</p>
        <div class="meta-info">
          <span>专辑: {{ music.album }}</span>
          <span>•</span>
          <span>{{ music.year }}</span>
        </div>
        <div class="rating-display">
          <div class="stars">
            <span v-for="i in 5" :key="i" :class="['star', { filled: i <= Math.round(music.avgRating) }]">★</span>
          </div>
          <span class="rating-score">{{ music.avgRating?.toFixed(1) || '0.0' }}</span>
          <span class="rating-count">{{ music.ratingCount }} 人评分</span>
        </div>
      </div>
    </div>

    <!-- Rating Section -->
    <div class="rating-section" v-if="userStore.user">
      <div class="section-card">
        <h3>我的评分</h3>
        <p class="section-desc">分享你对这首歌的看法</p>
        <div class="my-rating">
          <div class="star-rating">
            <span v-for="i in 5" :key="i" :class="['star-btn', { active: i <= myScore }]" @click="myScore = i">★</span>
          </div>
          <span class="score-text">{{ scoreTexts[myScore - 1] || '点击评分' }}</span>
        </div>
        <textarea v-model="myComment" placeholder="写下你的评价（可选）..." rows="3"></textarea>
        <button class="btn-primary" @click="submitRating">提交评分</button>
      </div>
    </div>

    <div v-else class="login-prompt">
      <p>登录后即可评分</p>
    </div>

    <!-- Reviews Section -->
    <div class="reviews-section">
      <div class="section-header">
        <h3>用户评价</h3>
        <span class="review-count">{{ ratings.length }} 条</span>
      </div>
      
      <div v-if="ratings.length > 0" class="reviews-list">
        <div v-for="r in ratings" :key="r.id" class="review-card">
          <div class="review-header">
            <div class="reviewer-avatar">{{ r.username.charAt(0).toUpperCase() }}</div>
            <div class="reviewer-info">
              <span class="reviewer-name">{{ r.username }}</span>
              <span class="review-date">{{ formatDate(r.created_at) }}</span>
            </div>
            <div class="review-stars">
              <span v-for="i in 5" :key="i" :class="['star-sm', { filled: i <= r.score }]">★</span>
            </div>
          </div>
          <p v-if="r.comment" class="review-content">{{ r.comment }}</p>
        </div>
      </div>

      <div v-else class="empty-reviews">
        <div class="empty-icon">💬</div>
        <p>暂无评价，来做第一个评价的人吧</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'
import api from '../api'

const route = useRoute()
const userStore = useUserStore()
const music = ref(null)
const ratings = ref([])
const myScore = ref(0)
const myComment = ref('')
const scoreTexts = ['很差', '较差', '一般', '推荐', '力荐']

const fetchMusic = async () => {
  const { data } = await api.get(`/api/music/${route.params.id}`)
  music.value = data
}

const fetchRatings = async () => {
  const { data } = await api.get('/api/ratings', { params: { music_id: route.params.id } })
  ratings.value = data.data
}

const submitRating = async () => {
  if (myScore.value === 0) return ElMessage.warning('请选择评分')
  await api.post('/api/ratings', { music_id: route.params.id, score: myScore.value, comment: myComment.value })
  ElMessage.success('评分成功')
  fetchMusic()
  fetchRatings()
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

onMounted(() => { fetchMusic(); fetchRatings() })
</script>

<style scoped>
.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 14px;
  cursor: pointer;
  margin-bottom: 32px;
  padding: 8px 0;
  transition: color 0.2s;
}

.back-btn:hover { color: var(--text); }

.back-btn svg { width: 20px; height: 20px; }

/* Music Header */
.music-header {
  display: flex;
  gap: 48px;
  margin-bottom: 48px;
}

.cover-large {
  width: 280px;
  height: 280px;
  background: linear-gradient(135deg, #1e1e2e, #2d2d3d);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: var(--shadow);
}

.cover-large span {
  font-size: 100px;
  font-weight: 700;
  color: rgba(255,255,255,0.1);
}

.cover-large .cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 20px;
}

.music-info { flex: 1; padding-top: 20px; }

.genre-badge {
  display: inline-block;
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary);
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 16px;
}

.music-info h1 {
  font-size: 42px;
  font-weight: 700;
  margin-bottom: 8px;
  line-height: 1.2;
}

.artist-name {
  font-size: 20px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.meta-info {
  display: flex;
  gap: 12px;
  color: #52525b;
  font-size: 14px;
  margin-bottom: 24px;
}

.rating-display {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stars { display: flex; gap: 4px; }

.star {
  font-size: 24px;
  color: #3f3f46;
}

.star.filled { color: #fbbf24; }

.rating-score {
  font-size: 32px;
  font-weight: 700;
}

.rating-count {
  color: var(--text-secondary);
  font-size: 14px;
}

/* Rating Section */
.rating-section { margin-bottom: 48px; }

.section-card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 32px;
  border: 1px solid var(--border);
}

.section-card h3 {
  font-size: 20px;
  margin-bottom: 4px;
}

.section-desc {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 24px;
}

.my-rating {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.star-rating { display: flex; gap: 8px; }

.star-btn {
  font-size: 36px;
  color: #3f3f46;
  cursor: pointer;
  transition: all 0.2s;
}

.star-btn:hover, .star-btn.active { color: #fbbf24; transform: scale(1.1); }

.score-text {
  font-size: 16px;
  color: var(--text-secondary);
  font-weight: 500;
}

.section-card textarea {
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
  color: var(--text);
  font-size: 15px;
  resize: none;
  margin-bottom: 20px;
  font-family: inherit;
}

.section-card textarea:focus { outline: none; border-color: var(--primary); }

.section-card textarea::placeholder { color: #52525b; }

.login-prompt {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 32px;
  text-align: center;
  color: var(--text-secondary);
  margin-bottom: 48px;
  border: 1px solid var(--border);
}

/* Reviews Section */
.reviews-section {}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.section-header h3 { font-size: 20px; }

.review-count {
  background: var(--bg-card);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  color: var(--text-secondary);
}

.reviews-list { display: flex; flex-direction: column; gap: 16px; }

.review-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--border);
}

.review-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.reviewer-avatar {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, var(--primary), #a855f7);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
}

.reviewer-info { flex: 1; }

.reviewer-name { font-weight: 600; display: block; }

.review-date { font-size: 13px; color: var(--text-secondary); }

.review-stars { display: flex; gap: 2px; }

.star-sm { font-size: 16px; color: #3f3f46; }

.star-sm.filled { color: #fbbf24; }

.review-content {
  color: var(--text-secondary);
  line-height: 1.7;
}

.empty-reviews {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
}

.empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }

@media (max-width: 768px) {
  .music-header { flex-direction: column; gap: 24px; }
  .cover-large { width: 200px; height: 200px; margin: 0 auto; }
  .music-info { text-align: center; padding-top: 0; }
  .music-info h1 { font-size: 28px; }
  .rating-display { justify-content: center; }
}
</style>
