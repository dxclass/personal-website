<template>
  <div class="admin-page">
    <div class="page-header">
      <div class="header-left">
        <span class="material-symbols-outlined">lightbulb</span>
        <h1>创意工坊</h1>
      </div>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>标题</th>
            <th>分类</th>
            <th>作者</th>
            <th>状态</th>
            <th>时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in ideas" :key="item.id">
            <td class="col-id">{{ item.id }}</td>
            <td class="col-title">{{ item.title }}</td>
            <td><span class="tag">{{ item.category }}</span></td>
            <td>{{ item.user?.username || '--' }}</td>
            <td>
              <span class="status-badge" :class="item.status">
                <span class="status-dot"></span>
                {{ statusText(item.status) }}
              </span>
            </td>
            <td class="col-time">{{ formatTime(item.createdAt) }}</td>
            <td class="col-actions">
              <select class="status-select" :value="item.status" @change="updateStatus(item.id, $event.target.value)">
                <option value="pending">待审核</option>
                <option value="approved">已通过</option>
                <option value="rejected">已拒绝</option>
                <option value="implemented">已实现</option>
              </select>
              <button class="btn-sm btn-danger" @click="deleteIdea(item.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="ideas.length === 0" class="table-empty">
        <span class="material-symbols-outlined">lightbulb</span>
        <p>暂无创意投稿</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { workshopApi } from '../../api'

const ideas = ref([])
const fetchIdeas = async () => { ideas.value = await workshopApi.getAll() }
const statusText = (s) => ({ pending: '待审核', approved: '已通过', rejected: '已拒绝', implemented: '已实现' }[s] || s)

const updateStatus = async (id, status) => {
  await workshopApi.updateStatus(id, status)
  ElMessage.success('状态已更新')
  fetchIdeas()
}

const deleteIdea = async (id) => {
  await ElMessageBox.confirm('确定删除该创意？', '删除确认', { type: 'warning' })
  await workshopApi.delete(id)
  ElMessage.success('已删除')
  fetchIdeas()
}

const formatTime = (t) => t ? new Date(t).toLocaleString() : '--'
onMounted(fetchIdeas)
</script>

<style scoped>
.admin-page { max-width: 1200px; }
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
.header-left { display: flex; align-items: center; gap: 10px; }
.header-left .material-symbols-outlined { font-size: 24px; color: var(--primary); }
.header-left h1 { font-size: 20px; font-weight: 600; color: #1a1a1e; }
.table-card { background: #fff; border-radius: 12px; border: 1px solid #e5e7eb; box-shadow: 0 1px 3px rgba(0,0,0,0.04); overflow: hidden; }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th { padding: 12px 16px; text-align: left; font-size: 12px; font-weight: 600; color: #9a9aa4; text-transform: uppercase; letter-spacing: 0.03em; background: #f9fafb; border-bottom: 1px solid #e5e7eb; }
.data-table td { padding: 14px 16px; font-size: 14px; color: #1a1a1e; border-bottom: 1px solid #f3f4f6; }
.data-table tr:hover td { background: #f9fafb; }
.col-id { width: 60px; color: #9a9aa4; }
.col-title { font-weight: 500; }
.col-time { width: 160px; color: #9a9aa4; font-size: 13px; }
.col-actions { width: 200px; }
.tag { display: inline-block; padding: 2px 8px; background: #eff6ff; color: #2563eb; border-radius: 4px; font-size: 12px; font-weight: 500; }

.status-badge {
  display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px;
  border-radius: 20px; font-size: 12px; font-weight: 500;
}
.status-dot { width: 6px; height: 6px; border-radius: 50%; }
.status-badge.pending { background: #fef3c7; color: #92400e; }
.status-badge.pending .status-dot { background: #f59e0b; }
.status-badge.approved { background: #d1fae5; color: #065f46; }
.status-badge.approved .status-dot { background: #10b981; }
.status-badge.rejected { background: #fee2e2; color: #991b1b; }
.status-badge.rejected .status-dot { background: #ef4444; }
.status-badge.implemented { background: #dbeafe; color: #1e40af; }
.status-badge.implemented .status-dot { background: #3b82f6; }

.status-select {
  padding: 4px 8px; border: 1px solid #e5e7eb; border-radius: 6px;
  font-size: 12px; color: #5c5c66; background: #fff; cursor: pointer; outline: none;
  margin-right: 6px;
}
.status-select:focus { border-color: var(--primary); }

.btn-sm { padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer; border: 1px solid #e5e7eb; background: #fff; color: #5c5c66; transition: all 0.2s ease; }
.btn-danger:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
.table-empty { padding: 48px; text-align: center; color: #9a9aa4; }
.table-empty .material-symbols-outlined { font-size: 40px; color: #d1d5db; display: block; margin-bottom: 8px; }
</style>
