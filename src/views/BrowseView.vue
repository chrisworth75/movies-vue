<template>
  <div>
    <form @submit.prevent="handleSearch" class="search-form">
      <div class="search-container">
        <input
          type="text"
          placeholder="Search movies..."
          v-model="searchQuery"
          class="search-input"
        />
      </div>
      <button type="submit" class="search-button">Search</button>
      <button type="button" @click="fetchMovies" class="reset-button">Reset</button>
    </form>

    <div v-if="loading" class="loading">Loading movies...</div>
    <div v-else-if="error" class="error">Error: {{ error }}</div>

    <div v-else class="movies-grid">
      <div v-for="movie in movies" :key="movie.tconst" class="movie-card">
        <div class="movie-header">
          <h2>{{ movie.primaryTitle }}</h2>
          <span v-if="movie.averageRating" class="rating">⭐ {{ movie.averageRating }}/10</span>
        </div>
        <div class="movie-info">
          <p v-if="movie.startYear" class="year">📅 {{ movie.startYear }}</p>
          <p v-if="movie.runtimeMinutes" class="runtime">⏱️ {{ movie.runtimeMinutes }} min</p>
          <p v-if="movie.genres" class="genre">🎭 {{ movie.genres }}</p>
          <p v-if="movie.numVotes" class="votes">👥 {{ movie.numVotes.toLocaleString() }} votes</p>
        </div>

        <div v-if="movie.personalRating" class="personal-rating">
          <span>Your Rating: {{ movie.personalRating }}/10 ⭐</span>
          <span v-if="movie.ranking" class="rank-badge">#{{ movie.ranking }}</span>
        </div>

        <div v-if="movie.inWatchlist" class="watchlist-badge">📋 In Watchlist</div>

        <div class="action-buttons">
          <button
            v-if="!movie.inWatchlist && !movie.watched"
            @click="addToWatchlist(movie)"
            class="add-button"
          >
            ➕ Add to Watchlist
          </button>

          <button
            v-if="!movie.watched && ratingMovieId !== movie.tconst"
            @click="markAsSeen(movie.tconst)"
            class="seen-button"
          >
            ✓ Seen
          </button>

          <div v-if="ratingMovieId === movie.tconst" class="star-rating">
            <button
              v-for="rating in [6, 7, 8, 9, 10]"
              :key="rating"
              @click="rateMovie(movie, rating)"
              class="star-button"
            >
              ★ {{ rating }}
            </button>
            <button @click="ratingMovieId = null" class="cancel-rating">Cancel</button>
          </div>

          <button
            v-if="!movie.watched"
            @click="deleteMovie(movie)"
            class="delete-button"
          >
            🗑️ Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from '../services/api'

const movies = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const ratingMovieId = ref(null)

const fetchMovies = async () => {
  console.log('[BrowseView] Fetching movies...')
  try {
    loading.value = true
    movies.value = await api.getMovies()
    error.value = null
    console.log(`[BrowseView] Loaded ${movies.value.length} movies`)
  } catch (err) {
    console.error('[BrowseView] Error fetching movies:', err)
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  if (!searchQuery.value.trim()) {
    fetchMovies()
    return
  }
  try {
    loading.value = true
    movies.value = await api.searchMovies(searchQuery.value)
    error.value = null
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const addToWatchlist = async (movie) => {
  try {
    await api.addToWatchlist(movie.tconst)
    await fetchMovies()
  } catch (err) {
    error.value = err.message
  }
}

const markAsSeen = (movieId) => {
  ratingMovieId.value = movieId
}

const rateMovie = async (movie, rating) => {
  try {
    await api.markAsWatched(movie.tconst, rating)
    ratingMovieId.value = null
    await fetchMovies()
  } catch (err) {
    error.value = err.message
  }
}

const deleteMovie = async (movie) => {
  try {
    await api.deleteMovie(movie.tconst)
    await fetchMovies()
  } catch (err) {
    error.value = err.message
  }
}

onMounted(() => {
  console.log('[BrowseView] Component mounted')
  fetchMovies()
})

onUnmounted(() => {
  console.log('[BrowseView] Component unmounted')
})
</script>
