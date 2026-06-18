<template>
  <div class="game-iframe-wrapper" ref="wrapper">
    <div class="iframe-toolbar">
      <span class="toolbar-title">
        <span class="material-symbols-outlined">sports_esports</span>
        游戏区域
      </span>
      <button class="btn-fullscreen" @click="toggleFullscreen">
        <span class="material-symbols-outlined">{{ isFullscreen ? 'fullscreen_exit' : 'fullscreen' }}</span>
        {{ isFullscreen ? '退出全屏' : '全屏游戏' }}
      </button>
    </div>
    <iframe ref="iframe" :src="gameUrl" width="100%" height="500" frameborder="0" sandbox="allow-scripts allow-same-origin"></iframe>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'
import { gamesApi } from '../api'

const props = defineProps({ gameUrl: String, gameId: Number })
const emit = defineEmits(['score-submitted'])
const iframe = ref(null)
const wrapper = ref(null)
const isFullscreen = ref(false)
const userStore = useUserStore()

const toggleFullscreen = () => {
  const el = wrapper.value
  if (!el) return
  if (!document.fullscreenElement) {
    el.requestFullscreen().then(() => { isFullscreen.value = true }).catch(() => {})
  } else {
    document.exitFullscreen().then(() => { isFullscreen.value = false }).catch(() => {})
  }
}

const onFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
}

const handleMessage = async e => {
  if (e.data?.type === 'SUBMIT_SCORE') {
    const score = e.data.payload?.score
    if (!userStore.isLoggedIn) { ElMessage.warning('请先登录再提交分数'); return }
    try {
      const res = await gamesApi.submitScore(props.gameId, score)
      ElMessage.success(res.msg || '分数提交成功')
      emit('score-submitted')
    } catch (err) { /* interceptor already shows error */ }
  }
}

onMounted(() => {
  window.addEventListener('message', handleMessage)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})
onUnmounted(() => {
  window.removeEventListener('message', handleMessage)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

<style scoped>
.game-iframe-wrapper {
  margin: 0;
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: #000;
}
.game-iframe-wrapper:fullscreen {
  display: flex;
  flex-direction: column;
  border-radius: 0;
}
.game-iframe-wrapper:fullscreen iframe {
  flex: 1;
  height: 100%;
}
.iframe-toolbar {
  padding: 10px 16px;
  background: var(--surface-container-low);
  border-bottom: 1px solid var(--outline-variant);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.toolbar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--on-surface);
}
.toolbar-title .material-symbols-outlined {
  color: var(--primary);
}
.btn-fullscreen {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  background: var(--primary);
  color: var(--on-primary);
  border: none;
  border-radius: var(--radius-default);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-fullscreen:hover {
  background: var(--primary-container);
}
.game-iframe-wrapper:fullscreen .iframe-toolbar {
  background: var(--inverse-surface);
  border-bottom-color: rgba(255, 255, 255, 0.1);
}
.game-iframe-wrapper:fullscreen .toolbar-title {
  color: var(--inverse-on-surface);
}
.game-iframe-wrapper:fullscreen .btn-fullscreen {
  background: var(--primary-container);
  color: var(--on-primary-container);
}
</style>
