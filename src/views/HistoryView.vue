<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Quiz History</h1>
        <p class="mt-1 text-gray-600">Review your past quiz results and track your progress.</p>
      </div>
      <BaseButton variant="secondary" @click="router.push('/dashboard')" aria-label="Go back to dashboard">
        ← Back to Dashboard
      </BaseButton>
    </div>

    <!-- Loading State -->
    <BaseCard v-if="isLoading" class="text-center py-12">
      <LoadingSpinner size="lg" class="mx-auto mb-4" />
      <p class="text-gray-600">Loading your quiz history...</p>
    </BaseCard>

    <!-- Empty State -->
    <BaseCard v-else-if="quizStore.history.length === 0" class="text-center py-12">
      <svg class="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No quiz history yet</h3>
      <p class="text-gray-500 mb-6">Start your first quiz to see your results here.</p>
      <BaseButton variant="primary" @click="router.push('/dashboard')">
        🚀 Start Your First Quiz
      </BaseButton>
    </BaseCard>

    <!-- History Table -->
    <BaseCard v-else padding="sm">
      <!-- Mobile: Card layout -->
      <div class="sm:hidden space-y-4">
        <div
          v-for="item in quizStore.history"
          :key="item.date.toString()"
          class="p-4 bg-gray-50 rounded-lg border border-gray-100"
        >
          <div class="flex justify-between items-start mb-2">
            <span class="font-medium text-gray-900">{{ item.topic }}</span>
            <span :class="[
              'px-2 py-1 text-xs font-medium rounded-full',
              item.score >= 7 ? 'bg-green-100 text-green-800' :
              item.score >= 5 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            ]">
              {{ item.score }}/10
            </span>
          </div>
          <div class="flex justify-between text-sm text-gray-500">
            <span>{{ item.mode }}</span>
            <span>{{ formatDate(item.date) }}</span>
          </div>
        </div>
      </div>

      <!-- Desktop: Table layout -->
      <div class="hidden sm:block overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-3 px-4 text-sm font-semibold text-gray-900">Date</th>
              <th class="text-left py-3 px-4 text-sm font-semibold text-gray-900">Topic</th>
              <th class="text-left py-3 px-4 text-sm font-semibold text-gray-900">Difficulty</th>
              <th class="text-right py-3 px-4 text-sm font-semibold text-gray-900">Score</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in quizStore.history"
              :key="item.date.toString()"
              class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <td class="py-3 px-4 text-sm text-gray-600">{{ formatDate(item.date) }}</td>
              <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ item.topic }}</td>
              <td class="py-3 px-4">
                <span :class="[
                  'px-2 py-1 text-xs font-medium rounded-full',
                  item.mode === 'Hard' ? 'bg-red-100 text-red-700' :
                  item.mode === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                ]">
                  {{ item.mode }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <span :class="[
                  'font-bold',
                  item.score >= 7 ? 'text-green-600' :
                  item.score >= 5 ? 'text-yellow-600' :
                  'text-red-600'
                ]">
                  {{ item.score }}/10
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuizStore } from '@/stores'
import { useRouter } from 'vue-router'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const quizStore = useQuizStore()
const router = useRouter()
const isLoading = ref(true)

function formatDate(date: Date): string {
  if (!(date instanceof Date)) {
    date = new Date(date)
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(async () => {
  try {
    await quizStore.loadHistory()
  } finally {
    isLoading.value = false
  }
})
</script>