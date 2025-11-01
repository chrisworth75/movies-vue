<template>
  <div class="recommendations-container">
    <div class="recommendations-header">
      <h2>Personalized Recommendations</h2>
      <button
        @click="generateRecommendations"
        :disabled="isGenerating"
        class="generate-button"
      >
        {{ isGenerating ? 'Generating...' : '🔄 Generate New Recommendations' }}
      </button>
    </div>

    <div v-if="loading" class="loading">Loading recommendations...</div>
    <div v-else-if="error" class="error">Error: {{ error }}</div>

    <div v-else-if="recommendations.length === 0 && !isGenerating" class="empty-recommendations">
      <h3>No Recommendations Yet</h3>
      <p>Click the "Generate New Recommendations" button above to get personalized movie suggestions based on your watch history.</p>
    </div>

    <div v-else class="movies-grid">
      <div v-for="rec in recommendations" :key="rec.imdbId" class="movie-card">
        <div class="movie-header">
          <h2>{{ rec.primaryTitle }}</h2>
          <span v-if="rec.averageRating" class="rating">⭐ {{ rec.averageRating }}/10</span>
        </div>
        <div class="movie-info">
          <p v-if="rec.startYear" class="year">📅 {{ rec.startYear }}</p>
          <p v-if="rec.runtimeMinutes" class="runtime">⏱️ {{ rec.runtimeMinutes }} min</p>
          <p v-if="rec.genres" class="genre">🎭 {{ rec.genres }}</p>
          <p v-if="rec.numVotes" class="votes">👥 {{ rec.numVotes.toLocaleString() }} votes</p>
        </div>

        <div v-if="rec.recommendationScore" class="recommendation-score">
          <strong>Match Score: {{ rec.recommendationScore.toFixed(1) }}</strong>
        </div>

        <div v-if="rec.recommendationReason" class="recommendation-reason">
          {{ rec.recommendationReason }}
        </div>

        <div class="action-buttons">
          <button
            v-if="!rec.inWatchlist && !rec.watched"
            @click="addToWatchlist(rec)"
            class="add-button"
          >
            ➕ Add to Watchlist
          </button>

          <button
            v-if="!rec.watched && ratingMovieId !== rec.tconst"
            @click="markAsSeen(rec.tconst)"
            class="seen-button"
          >
            ✓ Seen
          </button>

          <div v-if="ratingMovieId === rec.tconst" class="star-rating">
            <button
              v-for="rating in [6, 7, 8, 9, 10]"
              :key="rating"
              @click="rateMovie(rec, rating)"
              class="star-button"
            >
              ★ {{ rating }}
            </button>
            <button @click="ratingMovieId = null" class="cancel-rating">Cancel</button>
          </div>

          <button
            @click="dismissRecommendation(rec.imdbId)"
            class="dismiss-button"
          >
            ✕ Not Interested
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from '../services/api'

const recommendations = ref([])
const loading = ref(true)
const error = ref(null)
const isGenerating = ref(false)
const ratingMovieId = ref(null)

const fetchRecommendations = async () => {
  console.log('[RecommendationsView] Fetching recommendations...')
  try {
    loading.value = true
    recommendations.value = await api.getRecommendations()
    error.value = null
    console.log(`[RecommendationsView] Loaded ${recommendations.value.length} recommendations`)
  } catch (err) {
    console.error('[RecommendationsView] Error fetching recommendations:', err)
    recommendations.value = []
    error.value = null
  } finally {
    loading.value = false
  }
}

const generateRecommendations = async () => {
  try {
    isGenerating.value = true
    await api.generateRecommendations()
    setTimeout(async () => {
      await fetchRecommendations()
      isGenerating.value = false
    }, 3000)
  } catch (err) {
    error.value = err.message
    isGenerating.value = false
  }
}

const dismissRecommendation = async (imdbId) => {
  try {
    await api.dismissRecommendation(imdbId)
    recommendations.value = recommendations.value.filter(r => r.imdbId !== imdbId)
  } catch (err) {
    error.value = err.message
  }
}

const addToWatchlist = async (rec) => {
  try {
    await api.addToWatchlist(rec.tconst)
    await fetchRecommendations()
  } catch (err) {
    error.value = err.message
  }
}

const markAsSeen = (movieId) => {
  ratingMovieId.value = movieId
}

const rateMovie = async (rec, rating) => {
  try {
    await api.markAsWatched(rec.tconst, rating)
    ratingMovieId.value = null
    await fetchRecommendations()
  } catch (err) {
    error.value = err.message
  }
}

onMounted(() => {
  console.log('[RecommendationsView] Component mounted')
  fetchRecommendations()
})

onUnmounted(() => {
  console.log('[RecommendationsView] Component unmounted')
})
</script>
