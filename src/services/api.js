const BASE_URL = 'http://localhost:3400/api'

const log = (method, endpoint, params = {}, data = null) => {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0]
  console.log(`[${timestamp}] [API] ${method} ${endpoint}`, params)
  if (data) {
    console.log(`[${timestamp}] [API] Response:`, data)
  }
}

export const api = {
  async getMovies(page = 0, size = 50, minRating = 7.0, minYear = 1990) {
    log('GET', '/imdb/movies', { page, size, minRating, minYear })
    const response = await fetch(
      `${BASE_URL}/imdb/movies?page=${page}&size=${size}&minRating=${minRating}&minYear=${minYear}`
    )
    const data = await response.json()
    log('GET', '/imdb/movies', {}, `${data.length} movies`)
    return data
  },

  async getTopRanked() {
    log('GET', '/imdb/top-ranked')
    const response = await fetch(`${BASE_URL}/imdb/top-ranked`)
    const data = await response.json()
    log('GET', '/imdb/top-ranked', {}, `${data.length} movies`)
    return data
  },

  async getRecommendations(limit = 50) {
    log('GET', '/recommendations', { limit })
    const response = await fetch(`${BASE_URL}/recommendations?limit=${limit}`)
    const data = await response.json()
    log('GET', '/recommendations', {}, `${data.length} recommendations`)
    return data
  },

  async generateRecommendations() {
    log('POST', '/recommendations/generate')
    const response = await fetch(`${BASE_URL}/recommendations/generate`, {
      method: 'POST'
    })
    const data = await response.json()
    log('POST', '/recommendations/generate', {}, 'Complete')
    return data
  },

  async dismissRecommendation(imdbId) {
    log('POST', `/recommendations/${imdbId}/dismiss`, { imdbId })
    const response = await fetch(`${BASE_URL}/recommendations/${imdbId}/dismiss`, {
      method: 'POST'
    })
    const data = await response.json()
    log('POST', `/recommendations/${imdbId}/dismiss`, {}, 'Dismissed')
    return data
  },

  async searchMovies(query) {
    log('GET', '/imdb/search', { query })
    const response = await fetch(
      `${BASE_URL}/imdb/search?query=${encodeURIComponent(query)}`
    )
    const data = await response.json()
    log('GET', '/imdb/search', {}, `${data.length} results`)
    return data
  },

  async addToWatchlist(imdbId) {
    log('POST', '/watchlist', { imdbId })
    const response = await fetch(`${BASE_URL}/watchlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imdbId, priority: 5, notes: '' })
    })
    const data = await response.json()
    log('POST', '/watchlist', {}, 'Added')
    return data
  },

  async markAsWatched(imdbId, rating, ranking = null) {
    log('POST', '/watched', { imdbId, rating, ranking })
    const response = await fetch(`${BASE_URL}/watched`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imdbId,
        watchDate: new Date().toISOString().split('T')[0],
        personalRating: rating,
        ranking: ranking,
        notes: '',
        rewatch: false
      })
    })
    const data = await response.json()
    log('POST', '/watched', {}, 'Marked as watched')
    return data
  },

  async deleteMovie(imdbId) {
    log('DELETE', `/imdb/movies/${imdbId}`, { imdbId })
    const response = await fetch(`${BASE_URL}/imdb/movies/${imdbId}`, {
      method: 'DELETE'
    })
    log('DELETE', `/imdb/movies/${imdbId}`, {}, response.ok ? 'Deleted' : 'Failed')
    return response.ok
  }
}
