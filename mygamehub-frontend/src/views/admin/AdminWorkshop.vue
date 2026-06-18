<template>
  <div class="admin-page">
    <div class="page-header">
      <div class="header-left">
        <span class="material-symbols-outlined">forum</span>
        <h1>社区管理</h1>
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
            <th>时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in posts" :key="p.id">
            <td class="col-id">{{ p.id }}</td>
            <td class="col-title">{{ p.title }}</td>
            <td><span class="tag">{{ p.category }}</span></td>
            <td>{{ p.user?.username || '--' }}</td>
            <td class="col-time">{{ formatTime(p.createdAt) }}</td>
            <td class="col-actions">
              <button class="btn-sm btn-danger" @click="deletePost(p.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="posts.length === 0" class="table-empty">
        <span class="material-symbols-outlined">forum</span>
        <p>暂无社区帖子</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { communityApi } from '../../api'

const posts = ref([])
const fetchPosts = async () => { posts.value = await communityApi.getAll() }
const deletePost = async (id) => {
  await ElMessageBox.confirm('确定删除该帖子？', '删除确认', { type: 'warning' })
  await communityApi.delete(id)
  ElMessage.success('已删除')
  fetchPosts()
}
const formatTime = (t) => t ? new Date(t).toLocaleString() : '--'
onMounted(fetchPosts)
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
.col-actions { width: 80px; }
.tag { display: inline-block; padding: 2px 8px; background: #eff6ff; color: #2563eb; border-radius: 4px; font-size: 12px; font-weight: 500; }
.btn-sm { padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer; border: 1px solid #e5e7eb; background: #fff; color: #5c5c66; transition: all 0.2s ease; }
.btn-danger:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
.table-empty { padding: 48px; text-align: center; color: #9a9aa4; }
.table-empty .material-symbols-outlined { font-size: 40px; color: #d1d5db; display: block; margin-bottom: 8px; }
</style>
