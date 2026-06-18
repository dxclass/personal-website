import { defineStore } from 'pinia'
import { gamesApi } from '../api'

export const useGameStore = defineStore('game', {
  state: () => ({
    games: [],
    currentGame: null,
    total: 0,
    page: 1,
    loading: false
  }),
  
  actions: {
    async fetchGames(params = {}) {
      this.loading = true
      try {
        const res = await gamesApi.getList(params)
        this.games = res.games
        this.total = res.total
        this.page = res.page
      } finally {
        this.loading = false
      }
    },
    
    async fetchGame(id) {
      this.loading = true
      try {
        const res = await gamesApi.getOne(id)
        this.currentGame = res
        return res
      } finally {
        this.loading = false
      }
    },
    
    async toggleLike(id) {
      return await gamesApi.toggleLike(id)
    },
    
    async submitScore(id, score) {
      return await gamesApi.submitScore(id, score)
    }
  }
})
