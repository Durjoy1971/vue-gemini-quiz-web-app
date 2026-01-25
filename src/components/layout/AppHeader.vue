<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores'
import { useRouter } from 'vue-router'
import { signOut } from 'firebase/auth'
import { auth } from '@/services/firebase'

const authStore = useAuthStore()
const router = useRouter()
const isMobileMenuOpen = ref(false)
const isLoggingOut = ref(false)

async function logout() {
  try {
    isLoggingOut.value = true
    await signOut(auth)
    authStore.setUser(null)
    router.push('/login')
  } catch (error) {
    console.error('Logout failed:', error)
  } finally {
    isLoggingOut.value = false
  }
}

function toggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}
</script>

<template>
  <header class="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <router-link 
          to="/dashboard" 
          class="flex items-center gap-2 text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
          aria-label="Go to Dashboard"
        >
          <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span class="hidden sm:inline">Quiz App</span>
        </router-link>

        <!-- Desktop Navigation -->
        <nav class="hidden md:flex items-center gap-6" role="navigation" aria-label="Main navigation">
          <router-link
            to="/dashboard"
            class="text-gray-600 hover:text-blue-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-blue-50"
            active-class="text-blue-600 bg-blue-50"
          >
            Dashboard
          </router-link>
          <router-link
            to="/history"
            class="text-gray-600 hover:text-blue-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-blue-50"
            active-class="text-blue-600 bg-blue-50"
          >
            History
          </router-link>
        </nav>

        <!-- User controls -->
        <div class="flex items-center gap-4">
          <!-- User Avatar -->
          <div v-if="authStore.user" class="hidden sm:flex items-center gap-3">
            <img
              v-if="authStore.user.photoURL"
              :src="authStore.user.photoURL"
              :alt="authStore.user.displayName || 'User avatar'"
              class="w-8 h-8 rounded-full ring-2 ring-gray-100"
            />
            <span class="text-sm font-medium text-gray-700 hidden lg:inline">
              {{ authStore.user.displayName }}
            </span>
          </div>

          <!-- Logout button -->
          <button
            @click="logout"
            :disabled="isLoggingOut"
            class="hidden md:inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-red-50 disabled:opacity-50"
            aria-label="Sign out"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>{{ isLoggingOut ? 'Signing out...' : 'Logout' }}</span>
          </button>

          <!-- Mobile menu button -->
          <button
            @click="toggleMobileMenu"
            class="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            :aria-expanded="isMobileMenuOpen"
            aria-label="Toggle navigation menu"
          >
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path v-if="!isMobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile Navigation -->
      <nav
        v-if="isMobileMenuOpen"
        class="md:hidden py-4 border-t border-gray-100"
        role="navigation"
        aria-label="Mobile navigation"
      >
        <div class="flex flex-col gap-2">
          <router-link
            to="/dashboard"
            @click="isMobileMenuOpen = false"
            class="text-gray-600 hover:text-blue-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-blue-50"
            active-class="text-blue-600 bg-blue-50"
          >
            Dashboard
          </router-link>
          <router-link
            to="/history"
            @click="isMobileMenuOpen = false"
            class="text-gray-600 hover:text-blue-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-blue-50"
            active-class="text-blue-600 bg-blue-50"
          >
            History
          </router-link>
          <button
            @click="logout"
            :disabled="isLoggingOut"
            class="flex items-center gap-2 text-left text-gray-500 hover:text-red-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-red-50 disabled:opacity-50"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>{{ isLoggingOut ? 'Signing out...' : 'Logout' }}</span>
          </button>
        </div>
      </nav>
    </div>
  </header>
</template>
