<template>
  <div class="admin-page">
    <div class="page-header">
      <div class="header-left">
        <span class="material-symbols-outlined">chat</span>
        <h1>评论管理</h1>
      </div>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>用户</th>
            <th>游戏</th>
            <th>内容</th>
            <th>时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in comments" :key="c.id">
            <td class="col-id">{{ c.id }}</td>
            <td>{{ c.username || '--' }}</td>
            <td>{{ c.gameTitle || '--' }}</td>
            <td class="col-content">{{ c.content }}</td>
            <td class="col-time">{{ formatTime(c.createdAt) }}</td>
            <td class="col-actions">
              <button class="btn-sm btn-danger" @click="deleteComment(c.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="comments.length === 0" class="table-empty">
        <span class="material-symbols-outlined">chat</span>
        <p>暂无评论数据</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { commentsApi } from '../../api'

const comments = ref([])
const fetchComments = async () => { comments.value = await commentsApi.getAll() }
const deleteComment = async (id) => {
  await ElMessageBox.confirm('确定删除该评论？', '删除确认', { type: 'warning' })
  await commentsApi.delete(id)
  ElMessage.success('已删除')
  fetchComments()
}
const formatTime = (t) => t ? new Date(t).toLocaleString() : '--'
onMounted(fetchComments)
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
.col-content { max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.col-time { width: 160px; color: #9a9aa4; font-size: 13px; }
.col-actions { width: 80px; }
.btn-sm { padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer; border: 1px solid #e5e7eb; background: #fff; color: #5c5c66; transition: all 0.2s ease; }
.btn-danger:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
.table-empty { padding: 48px; text-align: center; color: #9a9aa4; }
.table-empty .material-symbols-outlined { font-size: 40px; color: #d1d5db; display: block; margin-bottom: 8px; }
</style>
