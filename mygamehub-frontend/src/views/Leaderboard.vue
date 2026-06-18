<template>
  <div class="leaderboard-page">
    <!-- Header -->
    <div class="page-header">
      <h2>
        <span class="material-symbols-outlined">local_fire_department</span>
        热门游戏排行榜
      </h2>
      <p class="header-desc">综合点赞、游玩、评论与分数数据计算热度</p>
    </div>

    <!-- Top 3 Podium -->
    <div class="podium" v-if="ranking.length >= 3">
      <div
        v-for="(item, idx) in podiumGames"
        :key="item.id"
        class="podium-item"
        :class="`podium-${idx + 1}`"
        @click="goGame(item.id)"
      >
        <div class="podium-rank">{{ idx + 1 }}</div>
        <div class="podium-cover">
          <img v-if="item.coverUrl" :src="item.coverUrl" :alt="item.title" />
          <div v-else class="cover-placeholder">
            <span class="material-symbols-outlined">sports_esports</span>
          </div>
        </div>
        <div class="podium-info">
          <p class="podium-title">{{ item.title }}</p>
          <p class="podium-heat">
            <span class="material-symbols-outlined">local_fire_department</span>
            {{ item.heat?.toLocaleString() }} 热度
          </p>
        </div>
        <div class="podium-bar" :style="{ height: podiumHeights[idx] + '%' }"></div>
      </div>
    </div>

    <!-- Ranking List (shows all when < 3, else shows from #4) -->
    <div class="ranking-list" v-if="ranking.length > 0">
      <div
        v-for="item in displayList"
        :key="item.id"
        class="ranking-item"
        @click="goGame(item.id)"
      >
        <div class="rank-num">{{ item.rank }}</div>
        <div class="rank-cover">
          <img v-if="item.coverUrl" :src="item.coverUrl" :alt="item.title" />
          <div v-else class="cover-placeholder small">
            <span class="material-symbols-outlined">sports_esports</span>
          </div>
        </div>
        <div class="rank-info">
          <p class="rank-title">{{ item.title }}</p>
          <div class="rank-tags">
            <span class="tag">{{ item.category }}</span>
            <span class="tag uploader">by {{ item.uploader?.username || '未知' }}</span>
          </div>
        </div>
        <div class="rank-stats">
          <div class="stat">
            <span class="material-symbols-outlined">favorite</span>
            <span>{{ item.likeCount }}</span>
          </div>
          <div class="stat">
            <span class="material-symbols-outlined">play_arrow</span>
            <span>{{ item.playCount }}</span>
          </div>
          <div class="stat">
            <span class="material-symbols-outlined">chat</span>
            <span>{{ item.commentCount }}</span>
          </div>
        </div>
        <div class="rank-heat">
          <span class="heat-value">{{ item.heat?.toLocaleString() }}</span>
          <span class="heat-label">热度</span>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <div class="empty-icon">
        <span class="material-symbols-outlined">local_fire_department</span>
      </div>
      <h3>暂无排名数据</h3>
      <p>还没有游戏上榜，快去添加游戏吧！</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { gamesApi } from '../api'

const router = useRouter()
const ranking = ref([])

const podiumGames = computed(() => ranking.value.slice(0, 3))
const displayList = computed(() => ranking.value.length < 3 ? ranking.value : ranking.value.slice(3))

//  podium bar heights based on heat relative to #1
const podiumHeights = computed(() => {
  if (!ranking.value.length) return [60, 50, 40]
  const max = ranking.value[0].heat || 1
  return [
    Math.max(40, ((ranking.value[0]?.heat || 0) / max) * 80),
    Math.max(30, ((ranking.value[1]?.heat || 0) / max) * 70),
    Math.max(20, ((ranking.value[2]?.heat || 0) / max) * 60)
  ]
})

const fetchRanking = async () => {
  ranking.value = await gamesApi.getRanking(20)
}

const goGame = (id) => {
  router.push(`/game/${id}`)
}

onMounted(fetchRanking)
</script>

<style scoped>
.leaderboard-page {
  max-width: 960px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  margin-bottom: var(--stack-lg);
}
.page-header h2 {
  font-size: 22px;
  font-weight: 700;
  color: var(--on-surface);
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.page-header h2 .material-symbols-outlined {
  color: #ef4444;
  font-variation-settings: 'FILL' 1;
}
.header-desc {
  font-size: 13px;
  color: var(--on-surface-variant);
}

/* Podium */
.podium {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 16px;
  margin-bottom: var(--stack-lg);
  padding: 24px 16px;
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
  box-shadow: var(--shadow-resting);
}
.podium-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: transform var(--transition-standard);
  flex: 1;
  max-width: 200px;
}
.podium-item:hover {
  transform: translateY(-4px);
}
.podium-rank {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: white;
}
.podium-1 .podium-rank {
  background: linear-gradient(135deg, #FFD700, #FFA500);
  box-shadow: 0 2px 8px rgba(255, 165, 0, 0.4);
}
.podium-2 .podium-rank {
  background: linear-gradient(135deg, #C0C0C0, #808080);
  box-shadow: 0 2px 8px rgba(128, 128, 128, 0.4);
}
.podium-3 .podium-rank {
  background: linear-gradient(135deg, #CD7F32, #8B4513);
  box-shadow: 0 2px 8px rgba(139, 69, 19, 0.4);
}
.podium-cover {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-default);
  overflow: hidden;
  flex-shrink: 0;
  background: var(--surface-container);
}
.podium-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.podium-info {
  text-align: center;
}
.podium-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px;
}
.podium-heat {
  font-size: 12px;
  color: #ef4444;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.podium-heat .material-symbols-outlined {
  font-size: 14px;
  font-variation-settings: 'FILL' 1;
}
.podium-bar {
  width: 100%;
  max-width: 120px;
  border-radius: 4px 4px 0 0;
  transition: height 0.5s ease;
}
.podium-1 .podium-bar {
  background: linear-gradient(180deg, rgba(255, 215, 0, 0.3), rgba(255, 165, 0, 0.5));
}
.podium-2 .podium-bar {
  background: linear-gradient(180deg, rgba(192, 192, 192, 0.3), rgba(128, 128, 128, 0.5));
}
.podium-3 .podium-bar {
  background: linear-gradient(180deg, rgba(205, 127, 50, 0.3), rgba(139, 69, 19, 0.5));
}

/* Cover Placeholder */
.cover-placeholder {
  width: 100%;
  height: 100%;
  background: var(--surface-container);
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover-placeholder .material-symbols-outlined {
  font-size: 32px;
  color: var(--outline-variant);
}
.cover-placeholder.small .material-symbols-outlined {
  font-size: 20px;
}

/* Ranking List */
.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ranking-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 20px;
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
  box-shadow: var(--shadow-resting);
  cursor: pointer;
  transition: all var(--transition-standard);
}
.ranking-item:hover {
  transform: translateX(4px);
  border-color: var(--primary);
  box-shadow: var(--shadow-elevated);
}
.rank-num {
  width: 32px;
  text-align: center;
  font-size: 16px;
  font-weight: 700;
  color: var(--on-surface-variant);
  flex-shrink: 0;
}
.rank-cover {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-default);
  overflow: hidden;
  flex-shrink: 0;
  background: var(--surface-container);
}
.rank-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.rank-info {
  flex: 1;
  min-width: 0;
}
.rank-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--on-surface);
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rank-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.tag {
  padding: 2px 10px;
  background: rgba(17, 76, 225, 0.08);
  color: var(--primary);
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 500;
}
.tag.uploader {
  background: var(--surface-container-high);
  color: var(--on-surface-variant);
}
.rank-stats {
  display: flex;
  gap: 16px;
  flex-shrink: 0;
}
.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--on-surface-variant);
}
.stat .material-symbols-outlined {
  font-size: 16px;
  color: var(--outline);
}
.rank-heat {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  min-width: 60px;
  flex-shrink: 0;
}
.heat-value {
  font-size: 16px;
  font-weight: 700;
  color: #ef4444;
}
.heat-label {
  font-size: 10px;
  color: var(--on-surface-variant);
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  background: var(--surface-container-lowest);
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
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
  max-width: 400px;
}

/* Responsive */
@media (max-width: 768px) {
  .podium {
    gap: 8px;
    padding: 16px 8px;
  }
  .podium-cover {
    width: 60px;
    height: 60px;
  }
  .podium-title {
    max-width: 100px;
    font-size: 12px;
  }
  .ranking-item {
    gap: 10px;
    padding: 12px 14px;
  }
  .rank-stats {
    display: none;
  }
  .rank-cover {
    width: 48px;
    height: 48px;
  }
}
</style>
