<template>
  <div class="comment-section">
    <!-- Comment Input -->
    <div class="comment-input-area" v-if="userStore.isLoggedIn">
      <div class="input-wrapper">
        <UserAvatar :username="userStore.user?.username" />
        <input
          v-model="newComment"
          class="comment-input"
          placeholder="写下你的评论..."
          @keyup.enter="addComment"
        />
        <button class="btn-send" @click="addComment" :disabled="!newComment.trim()">
          <span class="material-symbols-outlined">send</span>
        </button>
      </div>
    </div>
    <div class="login-hint" v-else>
      <span class="material-symbols-outlined">info</span>
      <span>请登录后发表评论</span>
    </div>

    <!-- Comment List -->
    <div class="comment-list">
      <div v-for="c in comments" :key="c.id" class="comment-item">
        <UserAvatar :username="c.user || c.username" />
        <div class="comment-body">
          <div class="comment-meta">
            <strong class="comment-author">{{ c.user || c.username }}</strong>
            <span class="comment-time">{{ formatTime(c.createdAt) }}</span>
            <button
              v-if="canDelete(c)"
              class="btn-delete"
              @click="deleteComment(c.id)"
            >
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>
          <p class="comment-text">{{ c.content }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'
import { commentsApi } from '../api'
import UserAvatar from './UserAvatar.vue'

const props = defineProps({ gameId: Number, comments: Array })
const emit = defineEmits(['refresh'])
const userStore = useUserStore()
const newComment = ref('')
const canDelete = c => userStore.isAdmin || c.userId === userStore.user?.id
const formatTime = t => new Date(t).toLocaleString()

const addComment = async () => {
  if (!newComment.value.trim()) return
  await commentsApi.add({ gameId: props.gameId, content: newComment.value })
  ElMessage.success('评论成功')
  newComment.value = ''
  emit('refresh')
}

const deleteComment = async id => {
  await commentsApi.delete(id)
  ElMessage.success('已删除')
  emit('refresh')
}
</script>

<style scoped>
.comment-section {
  padding: 20px 24px 24px;
}

/* Input Area */
.comment-input-area {
  margin-bottom: 20px;
}
.input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  transition: all var(--transition-standard);
}
.input-wrapper:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(17, 76, 225, 0.15);
}
.input-wrapper :deep(.user-avatar) {
  width: 32px !important;
  height: 32px !important;
  font-size: 14px !important;
  flex-shrink: 0;
}
.comment-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: var(--on-surface);
  outline: none;
}
.comment-input::placeholder {
  color: var(--outline);
}
.btn-send {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: var(--primary);
  color: var(--on-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-standard);
  flex-shrink: 0;
}
.btn-send:hover:not(:disabled) {
  background: var(--primary-container);
}
.btn-send:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.btn-send .material-symbols-outlined {
  font-size: 18px;
}

/* Login Hint */
.login-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--surface-container-low);
  border-radius: var(--radius-default);
  color: var(--on-surface-variant);
  font-size: 14px;
  margin-bottom: 20px;
}
.login-hint .material-symbols-outlined {
  font-size: 18px;
  color: var(--primary);
}

/* Comment List */
.comment-list {
  display: flex;
  flex-direction: column;
}
.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid var(--outline-variant);
}
.comment-item:last-child {
  border-bottom: none;
}
.comment-item :deep(.user-avatar) {
  width: 36px !important;
  height: 36px !important;
  font-size: 16px !important;
  flex-shrink: 0;
}
.comment-body {
  flex: 1;
  min-width: 0;
}
.comment-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.comment-author {
  font-size: 14px;
  color: var(--on-surface);
}
.comment-time {
  font-size: 12px;
  color: var(--outline);
}
.btn-delete {
  margin-left: auto;
  width: 28px;
  height: 28px;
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
.btn-delete .material-symbols-outlined {
  font-size: 16px;
}
.comment-text {
  font-size: 14px;
  color: var(--on-surface-variant);
  line-height: 20px;
}
</style>
