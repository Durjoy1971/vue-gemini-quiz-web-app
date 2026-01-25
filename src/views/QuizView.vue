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
        Question {{ quizStore.currentQuestionIndex + 1 }} of 10. {{ currentQuestion.question }}
      </span>
      <span v-else>
        Quiz complete. Your score is {{ quizStore.score }} out of 10.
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
          Question <span class="text-blue-600 font-bold">{{ quizStore.currentQuestionIndex + 1 }}</span> of 10
        </div>
      </div>
      
      <!-- Progress Bar -->
      <div class="mt-4 w-full bg-gray-200 rounded-full h-2 overflow-hidden" role="progressbar" :aria-valuenow="(quizStore.currentQuestionIndex / 10) * 100" aria-valuemin="0" aria-valuemax="100">
        <div
          class="bg-blue-600 h-2 rounded-full transition-all duration-300"
          :style="{ width: `${(quizStore.currentQuestionIndex / 10) * 100}%` }"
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
    <BaseCard v-else class="text-center">
      <div class="py-6">
        <div class="text-6xl mb-4">
          {{ quizStore.score >= 7 ? '🎉' : quizStore.score >= 5 ? '👍' : '📚' }}
        </div>
        <h2 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
        <p class="text-lg text-gray-600 mb-6">
          You scored <span class="font-bold text-blue-600">{{ quizStore.score }}</span> out of 10
        </p>
        
        <!-- Score visual -->
        <div class="flex justify-center gap-1 mb-6">
          <span
            v-for="i in 10"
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
        
        <BaseButton
          @click="saveAndBack"
          variant="primary"
          size="lg"
          :loading="isSaving"
          aria-label="Save results and return to dashboard"
        >
          Save & Back to Dashboard
        </BaseButton>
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
const interval = ref<number | null>(null)
const isSaving = ref(false)
const saveError = ref('')
const selectedAnswer = ref('')

const currentQuestion = computed<QuizQuestion | undefined>(
  () => quizStore.currentQuiz[quizStore.currentQuestionIndex],
)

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
  // Start timer
  interval.value = setInterval(() => {
    if (quizStore.timer > 0) quizStore.timer--
    else endQuiz()
  }, 1000)
  
  // Add keyboard listener
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  if (interval.value) clearInterval(interval.value)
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
    if (quizStore.currentQuestionIndex >= 10) endQuiz()
  }, 200)
}

function endQuiz() {
  if (interval.value) clearInterval(interval.value)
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

