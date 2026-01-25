<template>
  <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
    <BaseCard class="w-full max-w-md">
      <div class="text-center">
        <!-- Logo/Header -->
        <div class="mb-8">
          <div class="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <svg class="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-gray-900">Welcome to Quiz App</h1>
          <p class="mt-2 text-gray-600">Test your knowledge on any programming topic</p>
        </div>

        <!-- Error Alert -->
        <Alert
          v-if="error"
          type="error"
          :message="error"
          dismissible
          @dismiss="error = ''"
          class="mb-6"
        />

        <!-- Login Button -->
        <BaseButton
          @click="loginWithGoogle"
          variant="primary"
          size="lg"
          :loading="isLoading"
          class="w-full"
          aria-label="Sign in with your Google account"
        >
          <svg class="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Sign in with Google
        </BaseButton>

        <!-- Footer text -->
        <p class="mt-6 text-xs text-gray-500">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { auth, googleProvider } from '@/services/firebase'
import { useAuthStore } from '@/stores'
import { signInWithPopup } from 'firebase/auth'
import { useRouter } from 'vue-router'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Alert from '@/components/ui/Alert.vue'

const router = useRouter()
const authStore = useAuthStore()
const isLoading = ref(false)
const error = ref('')

async function loginWithGoogle() {
  try {
    isLoading.value = true
    error.value = ''
    const result = await signInWithPopup(auth, googleProvider)
    if (!result.user) throw new Error('No user information found after Google sign-in.')
    authStore.setUser(result.user)
    router.push('/dashboard')
  } catch (e) {
    console.error('Error during Google login:', e)
    error.value = e instanceof Error ? e.message : 'Failed to sign in. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>
