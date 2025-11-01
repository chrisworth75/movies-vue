<template>
  <div>
    <div v-if="loading" class="loading">Loading movies...</div>
    <div v-else-if="error" class="error">Error: {{ error }}</div>

    <div v-else class="movies-list">
      <div
        v-for="(movie, index) in movies"
        :key="movie.tconst"
        class="list-item"
        :class="{ highlighted: highlightedMovieId === movie.tconst }"
      >
        <div class="list-rank">{{ movie.ranking }}</div>
        <div class="list-poster"></div>
        <div class="list-content">
          <h2 class="list-title">{{ movie.primaryTitle }}</h2>
          <div class="list-meta">
            <span v-if="movie.startYear">{{ movie.startYear }}</span>
            <span v-if="movie.runtimeMinutes">{{ movie.runtimeMinutes }} min</span>
            <span v-if="movie.genres">{{ movie.genres }}</span>
          </div>
          <div class="list-rating">
            <span v-if="movie.averageRating" class="imdb-rating">{{ movie.averageRating }}</span>
            <span v-if="movie.personalRating" class="personal-rating-inline">
              Your Rating: {{ movie.personalRating }}/10
            </span>
          </div>
        </div>
        <div class="list-actions">
          <button
            @click="moveUp(movie, index)"
            class="arrow-button"
            :disabled="index === 0"
            title="Move up"
          >
            ▲
          </button>
          <button
            @click="moveDown(movie, index)"
            class="arrow-button"
            :disabled="index === movies.length - 1"
            title="Move down"
          >
            ▼
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { api } from '../services/api'

const movies = ref([])
const loading = ref(true)
const error = ref(null)
const highlightedMovieId = ref(null)
const movieRefs = ref({})

const fetchTopRanked = async () => {
  console.log('[Top100View] Fetching top ranked movies...')
  try {
    loading.value = true
    movies.value = await api.getTopRanked()
    error.value = null
    console.log(`[Top100View] Loaded ${movies.value.length} movies`)
  } catch (err) {
    console.error('[Top100View] Error fetching top ranked:', err)
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const moveUp = async (movie, currentIndex) => {
  if (currentIndex === 0) return

  const currentMovie = movies.value[currentIndex]
  const previousMovie = movies.value[currentIndex - 1]

  // Swap
  const tempRank = currentMovie.ranking
  currentMovie.ranking = previousMovie.ranking
  previousMovie.ranking = tempRank

  movies.value[currentIndex] = previousMovie
  movies.value[currentIndex - 1] = currentMovie

  highlightedMovieId.value = currentMovie.tconst
  setTimeout(() => {
    highlightedMovieId.value = null
  }, 1000)

  // Update backend
  try {
    await Promise.all([
      api.markAsWatched(currentMovie.tconst, currentMovie.personalRating, previousMovie.ranking),
      api.markAsWatched(previousMovie.tconst, previousMovie.personalRating, tempRank)
    ])
  } catch (err) {
    error.value = err.message
    await fetchTopRanked()
  }
}

const moveDown = async (movie, currentIndex) => {
  if (currentIndex === movies.value.length - 1) return

  const currentMovie = movies.value[currentIndex]
  const nextMovie = movies.value[currentIndex + 1]

  // Swap
  const tempRank = currentMovie.ranking
  currentMovie.ranking = nextMovie.ranking
  nextMovie.ranking = tempRank

  movies.value[currentIndex] = nextMovie
  movies.value[currentIndex + 1] = currentMovie

  highlightedMovieId.value = currentMovie.tconst
  setTimeout(() => {
    highlightedMovieId.value = null
  }, 1000)

  // Update backend
  try {
    await Promise.all([
      api.markAsWatched(currentMovie.tconst, currentMovie.personalRating, nextMovie.ranking),
      api.markAsWatched(nextMovie.tconst, nextMovie.personalRating, tempRank)
    ])
  } catch (err) {
    error.value = err.message
    await fetchTopRanked()
  }
}

onMounted(() => {
  console.log('[Top100View] Component mounted')
  fetchTopRanked()
})

onUnmounted(() => {
  console.log('[Top100View] Component unmounted')
})
</script>

<style scoped>
.highlighted {
  background-color: #fef3c7 !important;
  transition: background-color 1s ease-out;
}
</style>
