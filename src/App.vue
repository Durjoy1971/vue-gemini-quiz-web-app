<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from './stores'
import AppHeader from './components/layout/AppHeader.vue'
import LoadingSpinner from './components/ui/LoadingSpinner.vue'

const route = useRoute()
const authStore = useAuthStore()

const showHeader = computed(() => route.path !== '/login' && route.path !== '/')
</script>

<template>
  <!-- Loading state while auth initializes -->
  <div v-if="!authStore.isAuthReady" class="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-blue-50">
    <div class="text-center">
      <LoadingSpinner size="lg" class="mx-auto mb-4 text-blue-600" />
      <p class="text-gray-600">Loading...</p>
    </div>
  </div>

  <!-- Main app content -->
  <div v-else class="min-h-screen bg-linear-to-br from-gray-50 to-blue-50">
    <AppHeader v-if="showHeader" />
    <main class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
