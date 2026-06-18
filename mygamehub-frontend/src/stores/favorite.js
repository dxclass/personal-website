import { defineStore } from 'pinia'
import { favoritesApi } from '../api'

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    favorites: [],
    loading: false
  }),
  
  actions: {
    async fetchFavorites() {
      this.loading = true
      try {
        this.favorites = await favoritesApi.getList()
      } finally {
        this.loading = false
      }
    },
    
    async addFavorite(gameId) {
      await favoritesApi.add(gameId)
      await this.fetchFavorites()
    },
    
    async removeFavorite(gameId) {
      await favoritesApi.remove(gameId)
      await this.fetchFavorites()
    },
    
    isFavorite(gameId) {
      return this.favorites.some(f => f.id === gameId)
    }
  }
})
