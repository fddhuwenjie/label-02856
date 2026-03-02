<template>
  <div class="my-ratings">
    <div class="page-header">
      <h1>我的评分</h1>
      <p>你评价过的所有音乐</p>
    </div>

    <div v-if="ratings.length > 0" class="ratings-list">
      <div v-for="r in ratings" :key="r.id" class="rating-item" @click="$router.push(`/music/${r.music_id}`)">
        <div class="item-cover">
          <span>{{ r.music_title.charAt(0) }}</span>
        </div>
        <div class="item-info">
          <h3>{{ r.music_title }}</h3>
          <p>{{ r.artist }}</p>
        </div>
        <div class="item-rating">
          <div class="stars">
            <span v-for="i in 5" :key="i" :class="['star', { filled: i <= r.score }]">★</span>
          </div>
          <span class="rating-date">{{ formatDate(r.created_at) }}</span>
        </div>
        <p v-if="r.comment" class="item-comment">{{ r.comment }}</p>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon">⭐</div>
      <h3>还没有评分记录</h3>
      <p>去发现音乐并留下你的评价吧</p>
      <button class="btn-primary" @click="$router.push('/')">发现音乐</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const ratings = ref([])

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

onMounted(async () => {
  const { data } = await api.get('/api/ratings/my')
  ratings.value = data.data
})
</script>

<style scoped>
.page-header {
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.page-header p {
  color: var(--text-secondary);
}

.ratings-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rating-item {
  display: grid;
  grid-template-columns: 80px 1fr auto;
  gap: 20px;
  align-items: center;
  background: var(--bg-card);
  border-radius: 16px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.rating-item:hover {
  border-color: var(--border);
  transform: translateX(4px);
}

.item-cover {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #1e1e2e, #2d2d3d);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-cover span {
  font-size: 32px;
  font-weight: 700;
  color: rgba(255,255,255,0.1);
}

.item-info h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.item-info p {
  color: var(--text-secondary);
  font-size: 14px;
}

.item-rating {
  text-align: right;
}

.stars {
  display: flex;
  gap: 2px;
  justify-content: flex-end;
  margin-bottom: 4px;
}

.star {
  font-size: 18px;
  color: #3f3f46;
}

.star.filled {
  color: #fbbf24;
}

.rating-date {
  font-size: 13px;
  color: var(--text-secondary);
}

.item-comment {
  grid-column: 2 / -1;
  color: var(--text-secondary);
  font-size: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  margin-top: 4px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  font-size: 20px;
  margin-bottom: 8px;
}

.empty-state p {
  color: var(--text-secondary);
  margin-bottom: 24px;
}
</style>
