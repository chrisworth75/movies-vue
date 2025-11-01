<template>
  <div class="App">
    <header class="App-header">
      <div class="header-top">
        <h1>IMDB Movie Browser</h1>
        <div class="nav-links">
          <router-link to="/browse" class="nav-link" active-class="active">
            Browse Movies
          </router-link>
          <router-link to="/top100" class="nav-link" active-class="active">
            🏆 My Top 100
          </router-link>
          <router-link to="/recommendations" class="nav-link" active-class="active">
            💡 Recommendations
          </router-link>
        </div>
      </div>
    </header>

    <router-view />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
  console.log('[App] Mounted')
})

onUnmounted(() => {
  console.log('[App] Unmounted')
})
</script>
