import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Initialize auth listener before mounting app
const authStore = useAuthStore()
authStore.initializeAuthListener().then(() => {
  app.mount('#app')
})

