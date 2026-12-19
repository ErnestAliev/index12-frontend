import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useMainStore } from './stores/mainStore'
import { connectTeamDestinations } from './utils/teamDestination'

export function mountWorkspace(user) {
  const savedTheme = localStorage.getItem('theme')
  document.documentElement.setAttribute('data-theme', savedTheme === 'light' ? 'light' : 'dark')
  const app = createApp(App)
  app.use(createPinia())
  if (user) {
    const store = useMainStore()
    store.user = user
    store.isAuthLoading = false
  }
  connectTeamDestinations(router)
  app.use(router)
  app.mount('#app')
}
