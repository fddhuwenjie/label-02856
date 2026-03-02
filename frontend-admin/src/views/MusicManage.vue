<template>
  <div class="music-manage">
    <div class="page-header">
      <div>
        <h1>音乐管理</h1>
        <p>管理系统中的所有音乐</p>
      </div>
      <button class="btn-primary" @click="showDialog()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        添加音乐
      </button>
    </div>

    <!-- Music Table -->
    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>歌曲</th>
            <th>歌手</th>
            <th>专辑</th>
            <th>流派</th>
            <th>年份</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in musicList" :key="item.id">
            <td>
              <div class="music-cell">
                <div class="music-cover" v-if="!item.cover_url">{{ item.title.charAt(0) }}</div>
                <img v-else :src="item.cover_url" :alt="item.title" class="music-cover-img" />
                <span class="music-title">{{ item.title }}</span>
              </div>
            </td>
            <td>{{ item.artist }}</td>
            <td class="text-secondary">{{ item.album || '-' }}</td>
            <td><span class="genre-tag">{{ item.genre || '-' }}</span></td>
            <td class="text-secondary">{{ item.year || '-' }}</td>
            <td>
              <div class="action-btns">
                <button class="btn-icon" @click="showDialog(item)" title="编辑">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="btn-icon danger" @click="handleDelete(item.id)" title="删除">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="musicList.length === 0" class="empty-state">
        <p>暂无音乐数据</p>
      </div>

      <!-- Pagination -->
      <div v-if="total > limit" class="table-footer">
        <span class="page-info">共 {{ total }} 条</span>
        <div class="pagination">
          <button class="page-btn" :disabled="page === 1" @click="page--; fetchMusic()">上一页</button>
          <span>{{ page }} / {{ Math.ceil(total / limit) }}</span>
          <button class="page-btn" :disabled="page >= Math.ceil(total / limit)" @click="page++; fetchMusic()">下一页</button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="dialogVisible" class="modal-overlay" @click.self="dialogVisible = false">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ form.id ? '编辑音乐' : '添加音乐' }}</h3>
          <button class="modal-close" @click="dialogVisible = false">×</button>
        </div>
        <form @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-row">
            <div class="form-group">
              <label>歌曲名称 *</label>
              <input v-model="form.title" type="text" placeholder="请输入歌曲名称" required />
            </div>
            <div class="form-group">
              <label>歌手 *</label>
              <input v-model="form.artist" type="text" placeholder="请输入歌手名称" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>专辑</label>
              <input v-model="form.album" type="text" placeholder="请输入专辑名称" />
            </div>
            <div class="form-group">
              <label>流派</label>
              <input v-model="form.genre" type="text" placeholder="如：流行、摇滚" />
            </div>
          </div>
          <div class="form-group">
            <label>年份</label>
            <input v-model.number="form.year" type="number" placeholder="发行年份" min="1900" max="2030" />
          </div>
          <div class="form-group">
            <label>封面图片</label>
            <div class="cover-upload">
              <div class="cover-preview" v-if="form.cover_url">
                <img :src="form.cover_url" alt="封面预览" />
                <button type="button" class="cover-remove" @click="form.cover_url = ''">×</button>
              </div>
              <div class="cover-placeholder" v-else>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              </div>
              <input v-model="form.cover_url" type="text" placeholder="请输入封面图片URL" />
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="dialogVisible = false">取消</button>
            <button type="submit" class="btn-primary">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api'

const musicList = ref([])
const page = ref(1)
const limit = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const form = ref({})

const fetchMusic = async () => {
  const { data } = await api.get('/api/music', { params: { page: page.value, limit: limit.value } })
  musicList.value = data.data
  total.value = data.total
}

const showDialog = (row = {}) => {
  form.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (form.value.id) {
    await api.put(`/api/music/${form.value.id}`, form.value)
  } else {
    await api.post('/api/music', form.value)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  fetchMusic()
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除这首音乐吗？相关评分也会被删除。', '确认删除', { type: 'warning' })
  await api.delete(`/api/music/${id}`)
  ElMessage.success('删除成功')
  fetchMusic()
}

onMounted(fetchMusic)
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.page-header h1 { font-size: 28px; font-weight: 700; margin-bottom: 4px; }

.page-header p { color: var(--text-secondary); }

.btn-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--primary);
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover { background: var(--primary-dark); }

.btn-primary svg { width: 18px; height: 18px; }

/* Table */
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

.music-cell { display: flex; align-items: center; gap: 12px; }

.music-cover {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #1e1e2e, #2d2d3d);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: rgba(255,255,255,0.1);
  flex-shrink: 0;
}

.music-cover-img {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.music-title { font-weight: 500; }

.text-secondary { color: var(--text-secondary); }

.genre-tag {
  display: inline-block;
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.action-btns { display: flex; gap: 8px; }

.btn-icon {
  width: 36px;
  height: 36px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-icon:hover { border-color: var(--primary); color: var(--primary); }

.btn-icon.danger:hover { border-color: var(--danger); color: var(--danger); }

.btn-icon svg { width: 16px; height: 16px; }

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid var(--border);
}

.page-info { color: var(--text-secondary); font-size: 14px; }

.pagination { display: flex; align-items: center; gap: 12px; }

.page-btn {
  background: var(--bg);
  border: 1px solid var(--border);
  padding: 8px 16px;
  border-radius: 8px;
  color: var(--text);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) { border-color: var(--primary); }

.page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.empty-state { text-align: center; padding: 60px; color: var(--text-secondary); }

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--bg-card);
  border-radius: 16px;
  width: 100%;
  max-width: 560px;
  border: 1px solid var(--border);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
}

.modal-header h3 { font-size: 18px; font-weight: 600; }

.modal-close {
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 24px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
}

.modal-close:hover { background: var(--bg-hover); color: var(--text); }

.modal-form { padding: 24px; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

.form-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }

.form-group label { font-size: 14px; font-weight: 500; color: var(--text-secondary); }

.form-group input {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
  color: var(--text);
  font-size: 14px;
  transition: all 0.2s;
}

.form-group input:focus { outline: none; border-color: var(--primary); }

.form-group input::placeholder { color: #52525b; }

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 8px;
}

.btn-secondary {
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text);
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover { border-color: var(--text-secondary); }

/* Cover Upload */
.cover-upload {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.cover-upload input {
  flex: 1;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
  color: var(--text);
  font-size: 14px;
  transition: all 0.2s;
}

.cover-upload input:focus { outline: none; border-color: var(--primary); }

.cover-upload input::placeholder { color: #52525b; }

.cover-preview {
  position: relative;
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.cover-remove {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background: var(--danger);
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.cover-remove:hover { transform: scale(1.1); }

.cover-placeholder {
  width: 80px;
  height: 80px;
  background: var(--bg);
  border: 2px dashed var(--border);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cover-placeholder svg {
  width: 32px;
  height: 32px;
  color: var(--text-secondary);
}
</style>
