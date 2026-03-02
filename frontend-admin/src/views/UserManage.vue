<template>
  <div class="user-manage">
    <div class="page-header">
      <h1>用户管理</h1>
      <p>管理系统中的所有用户</p>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>用户</th>
            <th>角色</th>
            <th>注册时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>
              <div class="user-cell">
                <div class="user-avatar" :class="{ admin: user.role === 'admin' }">
                  {{ user.username.charAt(0).toUpperCase() }}
                </div>
                <span class="user-name">{{ user.username }}</span>
              </div>
            </td>
            <td>
              <span :class="['role-badge', user.role]">
                {{ user.role === 'admin' ? '管理员' : '普通用户' }}
              </span>
            </td>
            <td class="text-secondary">{{ formatDate(user.created_at) }}</td>
            <td>
              <button 
                class="btn-icon danger" 
                @click="handleDelete(user.id)" 
                :disabled="user.role === 'admin'"
                :title="user.role === 'admin' ? '无法删除管理员' : '删除用户'"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="users.length === 0" class="empty-state">
        <p>暂无用户数据</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api'

const users = ref([])

const fetchUsers = async () => {
  const { data } = await api.get('/api/users')
  users.value = data.data
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定要删除该用户吗？用户的所有评分也会被删除。', '确认删除', { type: 'warning' })
  await api.delete(`/api/users/${id}`)
  ElMessage.success('删除成功')
  fetchUsers()
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

onMounted(fetchUsers)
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

.user-cell { display: flex; align-items: center; gap: 12px; }

.user-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #3f3f46, #52525b);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.user-avatar.admin {
  background: linear-gradient(135deg, var(--primary), #a855f7);
}

.user-name { font-weight: 500; }

.role-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.role-badge.admin {
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary);
}

.role-badge.user {
  background: rgba(161, 161, 170, 0.1);
  color: var(--text-secondary);
}

.text-secondary { color: var(--text-secondary); }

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

.btn-icon:hover:not(:disabled) { border-color: var(--danger); color: var(--danger); }

.btn-icon:disabled { opacity: 0.3; cursor: not-allowed; }

.btn-icon svg { width: 16px; height: 16px; }

.empty-state { text-align: center; padding: 60px; color: var(--text-secondary); }
</style>
