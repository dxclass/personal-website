<template>
  <div class="community-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h2>
          <span class="material-symbols-outlined">forum</span>
          社区
        </h2>
        <p>分享游戏心得、交流技巧、结识志同道合的玩家</p>
      </div>
      <button v-if="userStore.isLoggedIn" class="btn-primary" @click="showDialog = true">
        <span class="material-symbols-outlined">add</span>
        发布帖子
      </button>
    </div>

    <!-- Search & Filter -->
    <div class="filter-bar">
      <div class="search-input-wrapper">
        <span class="material-symbols-outlined search-icon">search</span>
        <input v-model="search" class="search-input" type="text" placeholder="搜索帖子..." @input="debouncedFetch" />
      </div>
      <select v-model="category" class="filter-select" @change="fetchPosts">
        <option value="">所有分类</option>
        <option value="讨论">讨论</option>
        <option value="攻略">攻略</option>
        <option value="分享">分享</option>
        <option value="求助">求助</option>
      </select>
    </div>

    <!-- Post List -->
    <div class="post-list" v-if="posts.length > 0">
      <div v-for="post in posts" :key="post.id" class="post-card">
        <div class="post-header">
          <UserAvatar :username="post.user?.username" />
          <div class="post-meta">
            <span class="post-author">{{ post.user?.username }}</span>
            <span class="post-time">{{ formatTime(post.createdAt) }}</span>
          </div>
          <span class="post-category">{{ post.category }}</span>
          <button v-if="canDelete(post)" class="btn-delete" @click="deletePost(post.id)">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
        <h3 class="post-title">{{ post.title }}</h3>
        <p class="post-content">{{ post.content }}</p>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="empty-state">
      <div class="empty-icon">
        <span class="material-symbols-outlined">forum</span>
      </div>
      <h3>暂无帖子</h3>
      <p>成为第一个发帖的人吧！</p>
    </div>

    <!-- Pagination -->
    <div class="pagination" v-if="total > 0">
      <button class="page-btn" :disabled="page <= 1" @click="page--; fetchPosts()">
        <span class="material-symbols-outlined">chevron_left</span>
      </button>
      <button v-for="p in displayedPages" :key="p" class="page-btn" :class="{ active: p === page, ellipsis: p === '...' }" :disabled="p === '...'" @click="p !== '...' && (page = p); p !== '...' && fetchPosts()">{{ p }}</button>
      <button class="page-btn" :disabled="page >= totalPages" @click="page++; fetchPosts()">
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
    </div>

    <!-- Create Dialog -->
    <el-dialog v-model="showDialog" title="发布新帖" width="500px">
      <div class="dialog-form">
        <div class="form-group">
          <label>分类</label>
          <select v-model="form.category" class="form-select">
            <option value="讨论">讨论</option>
            <option value="攻略">攻略</option>
            <option value="分享">分享</option>
            <option value="求助">求助</option>
          </select>
        </div>
        <div class="form-group">
          <label>标题</label>
          <input v-model="form.title" class="form-input" type="text" placeholder="请输入标题" />
        </div>
        <div class="form-group">
          <label>内容</label>
          <textarea v-model="form.content" class="form-textarea" rows="5" placeholder="请输入内容..."></textarea>
        </div>
      </div>
      <template #footer>
        <button class="btn-outline" @click="showDialog = false">取消</button>
        <button class="btn-primary" @click="submitPost">发布</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'
import { communityApi } from '../api'
import UserAvatar from '../components/UserAvatar.vue'

const userStore = useUserStore()
const posts = ref([])
const search = ref('')
const category = ref('')
const page = ref(1)
const total = ref(0)
const limit = 10
const showDialog = ref(false)
const form = ref({ title: '', content: '', category: '讨论' })

const totalPages = computed(() => Math.ceil(total.value / limit))

const displayedPages = computed(() => {
  const pages = []
  const tp = totalPages.value
  const cp = page.value
  if (tp <= 7) { for (let i = 1; i <= tp; i++) pages.push(i) }
  else {
    pages.push(1)
    if (cp > 3) pages.push('...')
    for (let i = Math.max(2, cp - 1); i <= Math.min(tp - 1, cp + 1); i++) pages.push(i)
    if (cp < tp - 2) pages.push('...')
    pages.push(tp)
  }
  return pages
})

let debounceTimer = null
const debouncedFetch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => { page.value = 1; fetchPosts() }, 300)
}

const fetchPosts = async () => {
  const res = await communityApi.getList({ search: search.value, category: category.value, page: page.value, limit })
  posts.value = res.posts
  total.value = res.total
}

const canDelete = (post) => userStore.isAdmin || post.userId === userStore.user?.id

const submitPost = async () => {
  if (!form.value.title.trim() || !form.value.content.trim()) {
    ElMessage.warning('标题和内容不能为空')
    return
  }
  await communityApi.create(form.value)
  ElMessage.success('发布成功')
  showDialog.value = false
  form.value = { title: '', content: '', category: '讨论' }
  fetchPosts()
}

const deletePost = async (id) => {
  await communityApi.delete(id)
  ElMessage.success('已删除')
  fetchPosts()
}

const formatTime = (t) => new Date(t).toLocaleString()

onMounted(fetchPosts)
</script>

<style scoped>
.community-page {
  max-width: 960px;
  margin: 0 auto;
}

/* Header */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--stack-lg);
  flex-wrap: wrap;
  gap: 16px;
}
.header-content h2 {
  font-size: 24px;
  font-weight: 700;
  color: var(--on-surface);
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.header-content h2 .material-symbols-outlined {
  color: var(--primary);
}
.header-content p {
  font-size: 14px;
  color: var(--on-surface-variant);
}
.btn-primary {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background: var(--primary);
  color: var(--on-primary);
  border: none;
  border-radius: var(--radius-default);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-primary:hover {
  background: var(--primary-container);
}

/* Filter Bar */
.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: var(--stack-lg);
}
.search-input-wrapper {
  flex: 1;
  position: relative;
}
.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--outline);
  font-size: 20px;
}
.search-input {
  width: 100%;
  padding: 12px 16px 12px 48px;
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  font-size: 14px;
  color: var(--on-surface);
  outline: none;
  transition: all var(--transition-standard);
}
.search-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
}
.filter-select {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  padding: 12px 16px;
  font-size: 14px;
  color: var(--on-surface);
  min-width: 140px;
  cursor: pointer;
  outline: none;
}

/* Post List */
.post-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: var(--stack-lg);
}
.post-card {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-resting);
  transition: all var(--transition-standard);
}
.post-card:hover {
  box-shadow: var(--shadow-hover);
}
.post-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.post-header :deep(.user-avatar) {
  width: 36px !important;
  height: 36px !important;
  font-size: 16px !important;
}
.post-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.post-author {
  font-size: 14px;
  font-weight: 600;
  color: var(--on-surface);
}
.post-time {
  font-size: 12px;
  color: var(--outline);
}
.post-category {
  padding: 4px 10px;
  background: var(--primary-fixed);
  color: var(--primary);
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
}
.btn-delete {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--outline);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-delete:hover {
  background: var(--error-container);
  color: var(--error);
}
.post-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 8px;
}
.post-content {
  font-size: 14px;
  color: var(--on-surface-variant);
  line-height: 20px;
}

/* Empty */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}
.empty-icon {
  width: 96px;
  height: 96px;
  background: var(--surface-container-high);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}
.empty-icon .material-symbols-outlined {
  font-size: 48px;
  color: var(--outline);
}
.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 8px;
}
.empty-state p {
  color: var(--on-surface-variant);
  font-size: 14px;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 0;
  border-top: 1px solid var(--outline-variant);
}
.page-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  background: var(--surface-container-lowest);
  color: var(--on-surface-variant);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.page-btn:hover:not(:disabled) {
  background: var(--surface-container-low);
}
.page-btn.active {
  background: var(--primary);
  color: var(--on-primary);
  border-color: var(--primary);
}
.page-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.page-btn.ellipsis {
  border: none;
  background: none;
  cursor: default;
  color: var(--outline);
}

/* Dialog Form */
.dialog-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--on-surface-variant);
  margin-bottom: 8px;
}
.form-select, .form-input, .form-textarea {
  width: 100%;
  padding: 10px 14px;
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  font-size: 14px;
  color: var(--on-surface);
  outline: none;
  transition: all var(--transition-standard);
}
.form-select:focus, .form-input:focus, .form-textarea:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
}
.form-textarea {
  resize: vertical;
  font-family: inherit;
}
.btn-outline {
  padding: 8px 20px;
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  background: transparent;
  color: var(--on-surface-variant);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  margin-right: 8px;
  transition: all var(--transition-standard);
}
.btn-outline:hover {
  border-color: var(--primary);
  color: var(--primary);
}
</style>
