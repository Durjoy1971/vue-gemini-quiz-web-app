<template>
  <div class="space-y-6 sm:space-y-8">
    <!-- Welcome Section -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div class="text-center sm:text-left">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">
          Welcome back, {{ user?.displayName || 'User' }}! 👋
        </h1>
        <p class="mt-2 text-gray-600">Ready to test your knowledge? Choose a topic and difficulty below.</p>
      </div>
      
      <!-- Quota Badge -->
      <div class="shrink-0">
        <div 
          :class="[
            'px-4 py-2 rounded-lg flex items-center gap-2',
            authStore.isQuotaExceeded 
              ? 'bg-red-100 text-red-700' 
              : 'bg-blue-100 text-blue-700'
          ]"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span class="font-medium">
            {{ authStore.remainingQuota }}/{{ authStore.quota.limit }} quizzes left today
          </span>
        </div>
      </div>
    </div>

    <!-- Quiz Configuration Card -->
    <BaseCard>
      <h2 class="text-lg font-semibold text-gray-900 mb-6">Start a New Quiz</h2>
      
      <form @submit.prevent="startQuiz" class="space-y-6">
        <!-- Topic Input -->
        <div>
          <label for="topic" class="block text-sm font-medium text-gray-700 mb-2">
            Topic
          </label>
          <input
            id="topic"
            v-model="topic"
            type="text"
            placeholder="e.g., Arrays, Binary Trees, Dynamic Programming"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            :disabled="isLoading"
            aria-describedby="topic-hint"
          />
          <p id="topic-hint" class="mt-1 text-sm text-gray-500">
            Enter any programming or computer science topic
          </p>
        </div>

        <!-- Difficulty Select -->
        <div>
          <label for="mode" class="block text-sm font-medium text-gray-700 mb-2">
            Difficulty
          </label>
          <select
            id="mode"
            v-model="mode"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
            :disabled="isLoading"
          >
            <option value="Easy">Easy - Basic concepts</option>
            <option value="Medium">Medium - Intermediate problems</option>
            <option value="Hard">Hard - Advanced challenges</option>
          </select>
        </div>

        <!-- Question Count Select -->
        <div>
          <label for="questionCount" class="block text-sm font-medium text-gray-700 mb-2">
            Number of Questions
          </label>
          <select
            id="questionCount"
            v-model="questionCount"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
            :disabled="isLoading"
          >
            <option :value="5">5 Questions (5 min)</option>
            <option :value="10">10 Questions (10 min)</option>
          </select>
        </div>

        <!-- Error Alert -->
        <Alert
          v-if="error"
          type="error"
          :message="error"
          dismissible
          @dismiss="error = ''"
        />

        <!-- Submit Button -->
        <div class="flex flex-col sm:flex-row gap-4">
          <BaseButton
            type="submit"
            variant="primary"
            size="lg"
            :loading="isLoading"
            :disabled="!topic.trim()"
            class="flex-1"
            aria-label="Start quiz on the selected topic"
          >
            🚀 Start Quiz
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <BaseCard padding="sm">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-blue-100 rounded-lg">
            <svg class="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div class="flex-1">
            <h3 class="font-medium text-gray-900">Quiz History</h3>
            <p class="text-sm text-gray-500">View your past quiz results</p>
          </div>
          <BaseButton variant="secondary" size="sm" @click="viewHistory">
            View
          </BaseButton>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore, useQuizStore } from '@/stores'
import { useRouter } from 'vue-router'
import type { User } from '@/stores'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import Alert from '@/components/ui/Alert.vue'

const authStore = useAuthStore()
const quizStore = useQuizStore()
const router = useRouter()

const topic = ref<string>('')
const mode = ref<string>('Easy')
const questionCount = ref<number>(10)
const isLoading = ref(false)
const error = ref('')

const user: User | null = authStore.user

// Fetch quota on mount
onMounted(async () => {
  await authStore.fetchQuota()
})

async function startQuiz() {
  if (!topic.value.trim()) {
    error.value = 'Please enter a topic to start the quiz'
    return
  }
  
  // Check quota before starting
  if (authStore.isQuotaExceeded) {
    error.value = `Daily limit reached (${authStore.quota.limit} quizzes). Resets in ${authStore.getResetTime()}`
    return
  }
  
  try {
    isLoading.value = true
    error.value = ''
    await quizStore.generateNewQuiz(topic.value, mode.value, questionCount.value)
    // Increment quota after successful generation
    await authStore.incrementQuota()
    router.push('/quiz')
  } catch (e) {
    console.error('Failed to generate quiz:', e)
    error.value = e instanceof Error ? e.message : 'Failed to generate quiz. Please try again.'
  } finally {
    isLoading.value = false
  }
}

function viewHistory() {
  quizStore.loadHistory()
  router.push('/history')
}
</script>
