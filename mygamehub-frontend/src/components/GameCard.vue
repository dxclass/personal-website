<template>
  <div class="game-card game-card-shadow" @click="$router.push(`/game/${game.id}`)">
    <div class="card-cover">
      <img v-if="game.coverUrl" :src="game.coverUrl" alt="cover" />
      <div v-else class="cover-placeholder">
        <span class="material-symbols-outlined">sports_esports</span>
      </div>
      <div class="card-badge">
        <span class="badge-tag">{{ game.category || '游戏' }}</span>
      </div>
    </div>
    <div class="card-body">
      <div class="card-header">
        <h3 class="card-title">{{ game.title }}</h3>
        <div class="card-likes">
          <span class="material-symbols-outlined">favorite</span>
          <span>{{ formatCount(game.likeCount) }}</span>
        </div>
      </div>
      <p class="card-desc">{{ game.description?.slice(0, 60) }}{{ game.description?.length > 60 ? '...' : '' }}</p>
      <div class="card-plays">
        <span class="material-symbols-outlined">play_arrow</span>
        <span>{{ formatCount(game.playCount) }}</span>
      </div>
      <div class="card-actions">
        <button class="btn-play" @click.stop="$router.push(`/game/${game.id}`)">
          开始游戏
        </button>
        <button class="btn-fav" @click.stop>
          <span class="material-symbols-outlined">favorite</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ game: Object })

const formatCount = (num) => {
  if (!num) return '0'
  if (num >= 10000) return (num / 10000).toFixed(1) + 'w'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k'
  return String(num)
}
</script>

<style scoped>
.game-card {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
}

.card-cover {
  position: relative;
  height: 192px;
  width: 100%;
  overflow: hidden;
}
.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 500ms ease;
}
.game-card:hover .card-cover img {
  transform: scale(1.1);
}
.cover-placeholder {
  width: 100%;
  height: 100%;
  background: var(--surface-container);
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover-placeholder .material-symbols-outlined {
  font-size: 48px;
  color: var(--outline-variant);
}
.card-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 4px;
}
.badge-tag {
  background: rgba(243, 242, 255, 0.9);
  backdrop-filter: blur(8px);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  font-size: 10px;
  font-weight: 700;
  color: var(--primary);
  text-transform: uppercase;
}

.card-body {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}
.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--on-surface);
  line-height: 24px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  margin-right: 8px;
}
.card-likes {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--outline);
  font-size: 12px;
  flex-shrink: 0;
}
.card-likes .material-symbols-outlined {
  font-size: 16px;
}
.card-desc {
  color: var(--on-surface-variant);
  font-size: 14px;
  line-height: 20px;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-plays {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--on-surface-variant);
  margin-bottom: 16px;
}
.card-plays .material-symbols-outlined {
  font-size: 18px;
}
.card-plays span:last-child {
  font-size: 12px;
  font-weight: 500;
}

.card-actions {
  margin-top: auto;
  display: flex;
  gap: 8px;
}
.btn-play {
  flex: 1;
  background: var(--secondary-container);
  color: var(--on-secondary-container);
  padding: 8px 0;
  border: none;
  border-radius: var(--radius-default);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-play:hover {
  filter: brightness(1.1);
}
.btn-play:active {
  transform: scale(0.98);
}
.btn-fav {
  width: 40px;
  height: 40px;
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-default);
  background: transparent;
  color: var(--outline);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-standard);
}
.btn-fav:hover {
  color: var(--error);
  border-color: var(--error);
  background: rgba(186, 26, 26, 0.1);
}
</style>
