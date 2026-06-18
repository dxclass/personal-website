<template>
  <div class="workshop-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h2>
          <span class="material-symbols-outlined">lightbulb</span>
          创意工坊
        </h2>
        <p>分享你的游戏创意，让更多人看到</p>
      </div>
      <button v-if="userStore.isLoggedIn" class="btn-primary" @click="showDialog = true">
        <span class="material-symbols-outlined">add</span>
        提交创意
      </button>
    </div>

    <!-- Idea List -->
    <div class="idea-list" v-if="ideas.length > 0">
      <div v-for="idea in ideas" :key="idea.id" class="idea-card">
        <div class="idea-header">
          <div class="idea-status" :class="idea.status">
            <span class="status-dot"></span>
            {{ statusText(idea.status) }}
          </div>
          <span class="idea-category">{{ idea.category }}</span>
          <button v-if="canDelete(idea)" class="btn-delete" @click="deleteIdea(idea.id)">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
        <h3 class="idea-title">{{ idea.title }}</h3>
        <p class="idea-desc">{{ idea.description }}</p>
        <div class="idea-footer">
          <div class="idea-author">
            <UserAvatar :username="idea.user?.username" />
            <span>{{ idea.user?.username }}</span>
          </div>
          <span class="idea-time">{{ formatTime(idea.createdAt) }}</span>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-card">
      <div class="empty-inner">
        <div class="empty-icon">
          <span class="material-symbols-outlined">lightbulb</span>
        </div>
        <h3>还没有创意投稿</h3>
        <p>成为第一个分享创意的人吧</p>
        <button v-if="userStore.isLoggedIn" class="btn-submit" @click="showDialog = true">
          提交第一个创意
        </button>
        <p v-else class="login-hint">
          <router-link to="/login">登录</router-link> 后即可提交创意
        </p>
      </div>
    </div>

    <!-- Pagination -->
    <div class="pagination" v-if="total > 0">
      <button class="page-btn" :disabled="page <= 1" @click="page--; fetchIdeas()">
        <span class="material-symbols-outlined">chevron_left</span>
      </button>
      <button v-for="p in displayedPages" :key="p" class="page-btn" :class="{ active: p === page, ellipsis: p === '...' }" :disabled="p === '...'" @click="p !== '...' && (page = p); p !== '...' && fetchIdeas()">{{ p }}</button>
      <button class="page-btn" :disabled="page >= totalPages" @click="page++; fetchIdeas()">
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
    </div>

    <!-- Create Dialog -->
    <el-dialog v-model="showDialog" title="提交创意" width="500px">
      <div class="dialog-form">
        <div class="form-group">
          <label>分类</label>
          <select v-model="form.category" class="form-select">
            <option value="创意">创意</option>
            <option value="玩法">玩法</option>
            <option value="角色">角色</option>
            <option value="关卡">关卡</option>
          </select>
        </div>
        <div class="form-group">
          <label>标题</label>
          <input v-model="form.title" class="form-input" type="text" placeholder="请输入创意标题" />
        </div>
        <div class="form-group">
          <label>描述</label>
          <textarea v-model="form.description" class="form-textarea" rows="5" placeholder="详细描述你的创意..."></textarea>
        </div>
      </div>
      <template #footer>
        <button class="btn-outline" @click="showDialog = false">取消</button>
        <button class="btn-primary" @click="submitIdea">提交</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'
import { workshopApi } from '../api'
import UserAvatar from '../components/UserAvatar.vue'

const userStore = useUserStore()
const ideas = ref([])
const page = ref(1)
const total = ref(0)
const limit = 10
const showDialog = ref(false)
const form = ref({ title: '', description: '', category: '创意' })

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

const statusText = (s) => ({ pending: '待审核', approved: '已通过', rejected: '已拒绝', implemented: '已实现' }[s] || s)

const fetchIdeas = async () => {
  const res = await workshopApi.getList({ page: page.value, limit })
  ideas.value = res.ideas
  total.value = res.total
}

const canDelete = (idea) => userStore.isAdmin || idea.userId === userStore.user?.id

const submitIdea = async () => {
  if (!form.value.title.trim() || !form.value.description.trim()) {
    ElMessage.warning('标题和描述不能为空')
    return
  }
  await workshopApi.create(form.value)
  ElMessage.success('提交成功')
  showDialog.value = false
  form.value = { title: '', description: '', category: '创意' }
  fetchIdeas()
}

const deleteIdea = async (id) => {
  await workshopApi.delete(id)
  ElMessage.success('已删除')
  fetchIdeas()
}

const formatTime = (t) => new Date(t).toLocaleString()

onMounted(fetchIdeas)
</script>

<style scoped>
.workshop-page {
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
  color: var(--secondary-container);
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
  background: var(--secondary-container);
  color: var(--on-secondary-container);
  border: none;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-primary:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
}

/* Idea List */
.idea-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: var(--stack-lg);
}
.idea-card {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-resting);
  transition: all var(--transition-standard);
}
.idea-card:hover {
  box-shadow: var(--shadow-hover);
}
.idea-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.idea-status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
}
.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.idea-status.pending {
  background: #fef3c7;
  color: #92400e;
}
.idea-status.pending .status-dot {
  background: #f59e0b;
}
.idea-status.approved {
  background: #d1fae5;
  color: #065f46;
}
.idea-status.approved .status-dot {
  background: #10b981;
}
.idea-status.rejected {
  background: #fee2e2;
  color: #991b1b;
}
.idea-status.rejected .status-dot {
  background: #ef4444;
}
.idea-status.implemented {
  background: #dbeafe;
  color: #1e40af;
}
.idea-status.implemented .status-dot {
  background: #3b82f6;
}
.idea-category {
  padding: 4px 10px;
  background: var(--primary-fixed);
  color: var(--primary);
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
}
.btn-delete {
  margin-left: auto;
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
.idea-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 8px;
}
.idea-desc {
  font-size: 14px;
  color: var(--on-surface-variant);
  line-height: 20px;
  margin-bottom: 16px;
}
.idea-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid var(--outline-variant);
}
.idea-author {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--on-surface-variant);
}
.idea-author :deep(.user-avatar) {
  width: 28px !important;
  height: 28px !important;
  font-size: 12px !important;
}
.idea-time {
  font-size: 12px;
  color: var(--outline);
}

/* Empty State Card */
.empty-card {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  margin-bottom: var(--stack-lg);
}
.empty-inner {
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
.empty-inner h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 8px;
}
.empty-inner p {
  color: var(--on-surface-variant);
  font-size: 14px;
  margin-bottom: 24px;
}
.btn-submit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 28px;
  background: var(--secondary-container);
  color: var(--on-secondary-container);
  border: none;
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-submit:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
}
.login-hint {
  color: var(--on-surface-variant);
  font-size: 14px;
}
.login-hint a {
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
}
.login-hint a:hover {
  text-decoration: underline;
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
