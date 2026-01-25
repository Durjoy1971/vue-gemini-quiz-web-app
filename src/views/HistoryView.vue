<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Quiz History</h1>
        <p class="mt-1 text-gray-600">Review your past quiz results, see answers, and retake quizzes.</p>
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
          :key="item.id || item.date.toString()"
          class="p-4 bg-gray-50 rounded-lg border border-gray-100"
        >
          <div class="flex justify-between items-start mb-2">
            <span class="font-medium text-gray-900">{{ item.topic }}</span>
            <span :class="[
              'px-2 py-1 text-xs font-medium rounded-full',
              item.score >= item.total * 0.7 ? 'bg-green-100 text-green-800' :
              item.score >= item.total * 0.5 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            ]">
              {{ item.score }}/{{ item.total }}
            </span>
          </div>
          <div class="flex justify-between text-sm text-gray-500 mb-3">
            <span>{{ item.mode }}</span>
            <span>{{ formatDate(item.date) }}</span>
          </div>
          <div class="flex gap-2">
            <BaseButton
              v-if="item.questions && item.questions.length > 0"
              variant="secondary"
              size="sm"
              @click="openReview(item)"
            >
              📝 Review
            </BaseButton>
            <BaseButton
              v-if="item.questions && item.questions.length > 0"
              variant="primary"
              size="sm"
              @click="retakeQuiz(item)"
            >
              🔄 Retake
            </BaseButton>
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
              <th class="text-center py-3 px-4 text-sm font-semibold text-gray-900">Score (First Time)</th>
              <th class="text-center py-3 px-4 text-sm font-semibold text-gray-900">Best Retake</th>
              <th class="text-right py-3 px-4 text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in quizStore.history"
              :key="item.id || item.date.toString()"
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
              <td class="py-3 px-4 text-center">
                <span :class="[
                  'font-bold',
                  item.score >= item.total * 0.7 ? 'text-green-600' :
                  item.score >= item.total * 0.5 ? 'text-yellow-600' :
                  'text-red-600'
                ]">
                  {{ item.score }}/{{ item.total }}
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <span v-if="item.retestScore !== undefined" class="font-bold text-purple-600">
                  {{ item.retestScore }}/{{ item.total }}
                </span>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="flex gap-2 justify-end">
                  <BaseButton
                    v-if="item.questions && item.questions.length > 0"
                    variant="secondary"
                    size="sm"
                    @click="openReview(item)"
                  >
                    📝 Review
                  </BaseButton>
                  <BaseButton
                    v-if="item.questions && item.questions.length > 0"
                    variant="primary"
                    size="sm"
                    @click="retakeQuiz(item)"
                  >
                    🔄 Retake
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Review Modal -->
    <Teleport to="body">
      <div
        v-if="showReviewModal && selectedItem"
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        @click.self="showReviewModal = false"
      >
        <div class="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div class="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
            <div>
              <h2 class="text-xl font-bold text-gray-900">{{ selectedItem.topic }}</h2>
              <p class="text-sm text-gray-500">
                Score: {{ selectedItem.score }}/{{ selectedItem.total }} • {{ selectedItem.mode }}
              </p>
            </div>
            <button @click="showReviewModal = false" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div class="p-6 space-y-4">
            <div
              v-for="(q, index) in selectedItem.questions"
              :key="index"
              class="p-4 rounded-lg border"
              :class="getAnswerResult(selectedItem, index) ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'"
            >
              <div class="flex items-start gap-3">
                <span
                  class="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  :class="getAnswerResult(selectedItem, index) ? 'bg-green-500' : 'bg-red-500'"
                >
                  {{ getAnswerResult(selectedItem, index) ? '✓' : '✗' }}
                </span>
                
                <div class="flex-1 min-w-0">
                  <h4 class="font-medium text-gray-900 mb-2">
                    <span class="text-gray-500">Q{{ index + 1 }}.</span>
                    {{ q.question }}
                  </h4>
                  
                  <div class="space-y-1 text-sm mb-3">
                    <p v-if="!getAnswerResult(selectedItem, index)" class="text-red-600">
                      <span class="font-medium">Your answer:</span>
                      {{ getUserAnswer(selectedItem, index) }}. {{ getOptionText(q.options, getUserAnswer(selectedItem, index)) }}
                    </p>
                    <p class="text-green-600">
                      <span class="font-medium">Correct answer:</span>
                      {{ q.answer }}. {{ getOptionText(q.options, q.answer) }}
                    </p>
                  </div>
                  
                  <div class="p-3 bg-white rounded border text-sm text-gray-600">
                    <span class="font-medium">Explanation:</span> {{ q.explanation }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="sticky bottom-0 bg-white border-t px-6 py-4 flex gap-3 justify-end">
            <BaseButton variant="secondary" @click="showReviewModal = false">
              Close
            </BaseButton>
            <BaseButton variant="primary" @click="retakeQuiz(selectedItem); showReviewModal = false">
              🔄 Retake This Quiz
            </BaseButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuizStore } from '@/stores'
import { useRouter } from 'vue-router'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

interface HistoryItem {
  id?: string
  topic: string
  mode: string
  score: number
  total: number
  retestScore?: number
  date: Date
  questions?: Array<{ question: string; options: string[]; answer: string; explanation: string }>
  userAnswers?: Array<{ selectedAnswer: string; isCorrect: boolean }>
}

const quizStore = useQuizStore()
const router = useRouter()
const isLoading = ref(true)
const showReviewModal = ref(false)
const selectedItem = ref<HistoryItem | null>(null)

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

function openReview(item: HistoryItem) {
  selectedItem.value = item
  showReviewModal.value = true
}

function retakeQuiz(item: HistoryItem) {
  if (!item.questions || item.questions.length === 0) {
    return
  }
  quizStore.loadQuizFromHistory(item as any)
  router.push('/quiz')
}

function getAnswerResult(item: HistoryItem, index: number): boolean {
  return item.userAnswers?.[index]?.isCorrect ?? false
}

function getUserAnswer(item: HistoryItem, index: number): string {
  return item.userAnswers?.[index]?.selectedAnswer ?? ''
}

function getOptionText(options: string[], letter: string): string {
  if (!letter) return ''
  const option = options.find(opt => opt.startsWith(letter + ':'))
  return option ? option.substring(3).trim() : ''
}

onMounted(async () => {
  try {
    await quizStore.loadHistory()
  } finally {
    isLoading.value = false
  }
})
</script>