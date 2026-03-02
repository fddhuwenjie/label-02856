<template>
  <div class="rating-manage">
    <div class="page-header">
      <h1>评分管理</h1>
      <p>查看所有用户的评分记录</p>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>用户</th>
            <th>歌曲</th>
            <th>歌手</th>
            <th>评分</th>
            <th>评价</th>
            <th>时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in ratings" :key="r.id">
            <td>
              <div class="user-cell">
                <div class="user-avatar">{{ r.username.charAt(0).toUpperCase() }}</div>
                <span>{{ r.username }}</span>
              </div>
            </td>
            <td>
              <div class="music-cell">
                <div class="music-cover">{{ r.music_title.charAt(0) }}</div>
                <span class="music-title">{{ r.music_title }}</span>
              </div>
            </td>
            <td class="text-secondary">{{ r.artist }}</td>
            <td>
              <div class="rating-stars">
                <span v-for="i in 5" :key="i" :class="['star', { filled: i <= r.score }]">★</span>
              </div>
            </td>
            <td>
              <span class="comment" :title="r.comment">{{ r.comment || '-' }}</span>
            </td>
            <td class="text-secondary">{{ formatDate(r.created_at) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-if="ratings.length === 0" class="empty-state">
        <p>暂无评分数据</p>
      </div>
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
  const { data } = await api.get('/api/ratings', { params: { limit: 100 } })
  ratings.value = data.data
})
</script>

<style scoped>
.page-header { margin-bottom: 24px; }

.page-header h1 { font-size: 28px; font-weight: 700; margin-bottom: 4px; }

.page-header p { color: var(--text-secondary); }

.table-card {
  background: var(--bg-card);
  border-radius: 16px;
  border: 1px solid var(--border);
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  text-align: left;
  padding: 16px 20px;
  font-weight: 500;
  color: var(--text-secondary);
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
}

.data-table td {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
}

.data-table tr:last-child td { border-bottom: none; }

.data-table tr:hover { background: var(--bg-hover); }

.user-cell { display: flex; align-items: center; gap: 10px; }

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, var(--primary), #a855f7);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 12px;
}

.music-cell { display: flex; align-items: center; gap: 10px; }

.music-cover {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #1e1e2e, #2d2d3d);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
  color: rgba(255,255,255,0.1);
}

.music-title { font-weight: 500; }

.text-secondary { color: var(--text-secondary); }

.rating-stars { display: flex; gap: 2px; }

.star { font-size: 16px; color: #3f3f46; }

.star.filled { color: #fbbf24; }

.comment {
  display: inline-block;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text-secondary);
}

.empty-state { text-align: center; padding: 60px; color: var(--text-secondary); }
</style>
