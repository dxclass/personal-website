<template>
  <div class="home">
    <!-- Search & Filter Section -->
    <section class="search-section">
      <div class="search-bar-wrapper">
        <div class="search-input-wrapper">
          <span class="material-symbols-outlined search-icon">search</span>
          <input
            v-model="search"
            class="search-input"
            type="text"
            placeholder="搜索你感兴趣的AI游戏..."
            @input="debouncedFetch"
          />
        </div>
        <div class="filter-group">
          <select v-model="category" class="filter-select" @change="fetchGames">
            <option value="">所有分类</option>
            <option value="休闲">休闲</option>
            <option value="动作">动作</option>
            <option value="益智">益智</option>
            <option value="策略">策略</option>
          </select>
          <select v-model="sort" class="filter-select" @change="fetchGames">
            <option value="">最近更新</option>
            <option value="playCount">最多游玩</option>
            <option value="likeCount">最高评分</option>
          </select>
        </div>
      </div>
    </section>

    <!-- Game Grid -->
    <div class="games-grid" v-if="games.length > 0">
      <GameCard v-for="g in games" :key="g.id" :game="g" />
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <div class="empty-icon">
        <span class="material-symbols-outlined">search_off</span>
      </div>
      <h2>未找到匹配项</h2>
      <p>抱歉，我们没能找到符合您筛选条件的AI游戏。请尝试更改搜索词或重置过滤器。</p>
      <button class="reset-btn" @click="resetFilters">重置所有过滤器</button>
    </div>

    <!-- Pagination -->
    <div class="pagination" v-if="total > 0">
      <button class="page-btn" :disabled="page <= 1" @click="page--; fetchGames()">
        <span class="material-symbols-outlined">chevron_left</span>
      </button>
      <button
        v-for="p in displayedPages"
        :key="p"
        class="page-btn"
        :class="{ active: p === page, ellipsis: p === '...' }"
        :disabled="p === '...'"
        @click="p !== '...' && (page = p); p !== '...' && fetchGames()"
      >{{ p }}</button>
      <button class="page-btn" :disabled="page >= totalPages" @click="page++; fetchGames()">
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { gamesApi } from '../api'
import GameCard from '../components/GameCard.vue'

const games = ref([])
const search = ref('')
const category = ref('')
const sort = ref('')
const page = ref(1)
const total = ref(0)
const limit = 12

const totalPages = computed(() => Math.ceil(total.value / limit))

const displayedPages = computed(() => {
  const pages = []
  const tp = totalPages.value
  const cp = page.value
  if (tp <= 7) {
    for (let i = 1; i <= tp; i++) pages.push(i)
  } else {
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
  debounceTimer = setTimeout(() => { page.value = 1; fetchGames() }, 300)
}

const fetchGames = async () => {
  const res = await gamesApi.getList({
    search: search.value,
    category: category.value,
    sort: sort.value,
    page: page.value,
    limit
  })
  games.value = res.games
  total.value = res.total
}

const resetFilters = () => {
  search.value = ''
  category.value = ''
  sort.value = ''
  page.value = 1
  fetchGames()
}

onMounted(fetchGames)
</script>

<style scoped>
/* Search Section */
.search-section {
  margin-bottom: var(--stack-lg);
}
.search-bar-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  background: var(--surface-container-low);
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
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
  box-shadow: 0 0 0 2px rgba(17, 76, 225, 0.15);
}
.search-input::placeholder {
  color: var(--outline);
}
.filter-group {
  display: flex;
  gap: 12px;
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
  transition: all var(--transition-standard);
}
.filter-select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(17, 76, 225, 0.15);
}

/* Game Grid */
.games-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--gutter);
  margin-bottom: var(--stack-lg);
}

/* Empty State */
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
.empty-state h2 {
  font-size: 32px;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 8px;
}
.empty-state p {
  color: var(--on-surface-variant);
  font-size: 14px;
  max-width: 400px;
  margin-bottom: 32px;
}
.reset-btn {
  color: var(--primary);
  font-weight: 700;
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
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

/* Responsive */
@media (max-width: 1024px) {
  .games-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 768px) {
  .games-grid { grid-template-columns: repeat(2, 1fr); }
  .search-bar-wrapper { flex-direction: column; }
  .filter-group { width: 100%; }
  .filter-select { flex: 1; }
}
@media (max-width: 480px) {
  .games-grid { grid-template-columns: 1fr; }
}
</style>
