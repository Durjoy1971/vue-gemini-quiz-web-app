<template>
  <div class="space-y-6">
    <!-- Screen reader announcements -->
    <div 
      role="status" 
      aria-live="polite" 
      aria-atomic="true"
      class="sr-only"
    >
      <span v-if="currentQuestion">
        Question {{ quizStore.currentQuestionIndex + 1 }} of {{ quizStore.currentQuiz.length }}. {{ currentQuestion.question }}
      </span>
      <span v-else>
        Quiz complete. Your score is {{ quizStore.score }} out of {{ quizStore.currentQuiz.length }}.
      </span>
    </div>

    <!-- Quiz Header -->
    <BaseCard padding="sm">
      <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
        <!-- Timer -->
        <div class="flex items-center gap-2 text-lg font-mono">
          <svg class="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span :class="{ 'text-red-600': quizStore.timer <= 60 }" aria-label="Time remaining">
            {{ Math.floor(quizStore.timer / 60) }}:{{ String(quizStore.timer % 60).padStart(2, '0') }}
          </span>
        </div>
        
        <!-- Progress -->
        <div class="text-sm font-medium text-gray-600">
          Question <span class="text-blue-600 font-bold">{{ quizStore.currentQuestionIndex + 1 }}</span> of {{ quizStore.currentQuiz.length }}
        </div>
      </div>
      
      <!-- Progress Bar -->
      <div class="mt-4 w-full bg-gray-200 rounded-full h-2 overflow-hidden" role="progressbar" :aria-valuenow="(quizStore.currentQuestionIndex / quizStore.currentQuiz.length) * 100" aria-valuemin="0" aria-valuemax="100">
        <div
          class="bg-blue-600 h-2 rounded-full transition-all duration-300"
          :style="{ width: `${(quizStore.currentQuestionIndex / quizStore.currentQuiz.length) * 100}%` }"
        ></div>
      </div>
    </BaseCard>

    <!-- Question Card -->
    <BaseCard v-if="currentQuestion">
      <h2 class="text-lg sm:text-xl font-medium text-gray-900 mb-6">
        {{ currentQuestion.question }}
      </h2>
      
      <div class="space-y-3" role="radiogroup" aria-label="Answer options">
        <button
          v-for="(opt, index) in currentQuestion.options"
          :key="opt"
          @click="selectAnswer(opt.charAt(0))"
          :class="[
            'w-full text-left p-4 rounded-lg border-2 transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            selectedAnswer === opt.charAt(0)
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
          ]"
          :aria-label="`Option ${String.fromCharCode(65 + index)}: ${opt.substring(3)}`"
        >
          <div class="flex items-start gap-3">
            <span :class="[
              'inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold shrink-0',
              selectedAnswer === opt.charAt(0)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600'
            ]">
              {{ opt.charAt(0) }}
            </span>
            <span class="text-gray-700">{{ opt.substring(3) }}</span>
          </div>
        </button>
      </div>

      <!-- Keyboard hints -->
      <p class="mt-4 text-sm text-gray-500 text-center">
        💡 Tip: Press <kbd class="px-2 py-0.5 bg-gray-100 rounded text-xs font-mono">1-4</kbd> or 
        <kbd class="px-2 py-0.5 bg-gray-100 rounded text-xs font-mono">A-D</kbd> to select an answer
      </p>
    </BaseCard>

    <!-- Quiz Complete Screen -->
    <BaseCard v-else>
      <div class="py-6 text-center">
        <div class="text-6xl mb-4">
          {{ quizStore.score >= quizStore.currentQuiz.length * 0.7 ? '🎉' : quizStore.score >= quizStore.currentQuiz.length * 0.5 ? '👍' : '📚' }}
        </div>
        <h2 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
        <p class="text-lg text-gray-600 mb-6">
          You scored <span class="font-bold text-blue-600">{{ quizStore.score }}</span> out of {{ quizStore.currentQuiz.length }}
        </p>
        
        <!-- Score visual -->
        <div class="flex justify-center gap-1 mb-6">
          <span
            v-for="i in quizStore.currentQuiz.length"
            :key="i"
            :class="[
              'w-4 h-4 rounded-full',
              i <= quizStore.score ? 'bg-green-500' : 'bg-gray-200'
            ]"
            :aria-hidden="true"
          ></span>
        </div>
        
        <Alert
          v-if="saveError"
          type="error"
          :message="saveError"
          dismissible
          @dismiss="saveError = ''"
          class="mb-6"
        />
        
        <!-- Action Buttons -->
        <div class="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          <BaseButton
            @click="saveAndBack"
            variant="primary"
            size="lg"
            :loading="isSaving"
            aria-label="Save results and return to dashboard"
          >
            Save & Back to Dashboard
          </BaseButton>
          <BaseButton
            @click="showReview = !showReview"
            variant="secondary"
            size="lg"
          >
            {{ showReview ? 'Hide Review' : '📝 Review Answers' }}
          </BaseButton>
        </div>
      </div>
      
      <!-- Answer Review Section -->
      <div v-if="showReview" class="border-t pt-6 space-y-4">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Answer Review</h3>
        
        <div
          v-for="(review, index) in answerReview"
          :key="index"
          class="p-4 rounded-lg border"
          :class="review.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'"
        >
          <div class="flex items-start gap-3">
            <span
              class="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
              :class="review.isCorrect ? 'bg-green-500' : 'bg-red-500'"
            >
              {{ review.isCorrect ? '✓' : '✗' }}
            </span>
            
            <div class="flex-1 min-w-0">
              <h4 class="font-medium text-gray-900 mb-2">
                <span class="text-gray-500">Q{{ index + 1 }}.</span>
                {{ review.question }}
              </h4>
              
              <div class="space-y-1 text-sm mb-3">
                <p v-if="!review.isCorrect" class="text-red-600">
                  <span class="font-medium">Your answer:</span>
                  {{ review.userAnswer }}. {{ getOptionText(review.options, review.userAnswer) }}
                </p>
                <p class="text-green-600">
                  <span class="font-medium">Correct answer:</span>
                  {{ review.correctAnswer }}. {{ getOptionText(review.options, review.correctAnswer) }}
                </p>
              </div>
              
              <div class="p-3 bg-white rounded border text-sm text-gray-600">
                <span class="font-medium">Explanation:</span> {{ review.explanation }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { useQuizStore } from '@/stores'
import { useRouter } from 'vue-router'
import type { QuizQuestion } from '@/services/gemini'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Alert from '@/components/ui/Alert.vue'

const quizStore = useQuizStore()
const router = useRouter()
const isSaving = ref(false)
const saveError = ref('')
const selectedAnswer = ref('')
const showReview = ref(false)

const currentQuestion = computed<QuizQuestion | undefined>(
  () => quizStore.currentQuiz[quizStore.currentQuestionIndex],
)

// Get answer review data from store
const answerReview = computed(() => quizStore.getAnswerReview())

// Helper to extract option text from "A: option text" format
function getOptionText(options: string[], letter: string | undefined): string {
  if (!letter) return ''
  const option = options.find(opt => opt.startsWith(letter + ':'))
  return option ? option.substring(3).trim() : ''
}

// Keyboard navigation handler
function handleKeyPress(event: KeyboardEvent) {
  if (!currentQuestion.value) return
  
  switch (event.key.toUpperCase()) {
    case '1': case 'A':
      selectAnswer('A')
      break
    case '2': case 'B':
      selectAnswer('B')
      break
    case '3': case 'C':
      selectAnswer('C')
      break
    case '4': case 'D':
      selectAnswer('D')
      break
  }
}

onMounted(() => {
  // Use store's timer management
  quizStore.startTimer()
  
  // Add keyboard listener
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  // Use store's timer management
  quizStore.stopTimer()
  window.removeEventListener('keydown', handleKeyPress)
})

function selectAnswer(selected: string) {
  if (!currentQuestion.value) return
  
  selectedAnswer.value = selected
  
  // Small delay for visual feedback
  setTimeout(() => {
    const correct = currentQuestion.value!.answer
    quizStore.answerQuestion(selected, correct)
    selectedAnswer.value = ''
    // Check if quiz is complete (use actual quiz length, not hardcoded 10)
    if (quizStore.currentQuestionIndex >= quizStore.currentQuiz.length) {
      quizStore.stopTimer()
    }
  }, 200)
}

function endQuiz() {
  quizStore.stopTimer()
}

async function saveAndBack() {
  try {
    isSaving.value = true
    saveError.value = ''
    await quizStore.saveHistory()
    router.push('/dashboard')
  } catch (error) {
    console.error('Failed to save quiz history:', error)
    saveError.value = error instanceof Error ? error.message : 'Failed to save quiz history'
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
</style>

