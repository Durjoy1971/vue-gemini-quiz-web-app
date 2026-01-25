import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores'

const router = createRouter({
  history: createWebHistory('/'),
  routes: [
    { 
      path: '/', 
      redirect: '/dashboard' 
    },
    { 
      path: '/login', 
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresGuest: true }
    },
    {
      path: '/dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/quiz',
      component: () => import('@/views/QuizView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/history',
      component: () => import('@/views/HistoryView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

// Navigation guard that uses store state
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  // Wait for auth to be ready
  if (!authStore.isAuthReady) {
    await authStore.initializeAuthListener()
  }

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const requiresGuest = to.matched.some((record) => record.meta.requiresGuest)

  if (requiresAuth && !authStore.isAuthenticated) {
    // Not authenticated, redirect to login with return URL
    next({
      path: '/login',
      query: { redirect: to.fullPath }
    })
  } else if (requiresGuest && authStore.isAuthenticated) {
    // Already logged in, redirect to dashboard
    next('/dashboard')
  } else {
    next()
  }
})

export default router

