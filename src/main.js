import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './App.css'

import BrowseView from './views/BrowseView.vue'
import Top100View from './views/Top100View.vue'
import RecommendationsView from './views/RecommendationsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/browse' },
    { path: '/browse', component: BrowseView },
    { path: '/top100', component: Top100View },
    { path: '/recommendations', component: RecommendationsView }
  ]
})

createApp(App).use(router).mount('#app')
