<template>
  <div class="p-4">
    <div class="flex justify-between">
      <div>
        Time Left: {{ Math.floor(quizStore.timer / 60) }}:{{
          String(quizStore.timer % 60).padStart(2, '0')
        }}
      </div>
      <div>Progress: {{ quizStore.currentQuestionIndex + 1 }} / 10</div>
    </div>
    <div v-if="currentQuestion" class="mt-4">
      <h2 class="text-xl">{{ currentQuestion.question }}</h2>
      <ul>
        <li v-for="opt in currentQuestion.options" :key="opt">
          <button
            @click="selectAnswer(opt.charAt(0))"
            class="block w-full text-left border p-2 mb-2"
          >
            {{ opt }}
          </button>
        </li>
      </ul>
    </div>
    <div v-else>
      <h2>Quiz Complete! Score: {{ quizStore.score }} / 10</h2>
      <p v-if="saveError" class="text-red-500 mt-2">{{ saveError }}</p>
      <button 
        @click="saveAndBack" 
        :disabled="isSaving"
        class="bg-blue-500 text-white px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ isSaving ? 'Saving...' : 'Save & Back to Dashboard' }}
      </button>
    </div>
    <div class="w-full bg-gray-200 h-2 mt-4">
      <div
        :style="{ width: `${(quizStore.currentQuestionIndex / 10) * 100}%` }"
        class="bg-blue-500 h-2"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { useQuizStore } from '@/stores'
import { useRouter } from 'vue-router'
import type { QuizQuestion } from '@/services/gemini'

const quizStore = useQuizStore()
const router = useRouter()
const interval = ref<number | null>(null)
const isSaving = ref(false)
const saveError = ref('')

const currentQuestion = computed<QuizQuestion | undefined>(
  () => quizStore.currentQuiz[quizStore.currentQuestionIndex],
)

onMounted(() => {
  interval.value = setInterval(() => {
    if (quizStore.timer > 0) quizStore.timer--
    else endQuiz()
  }, 1000)
})

onUnmounted(() => {
  if (interval.value) clearInterval(interval.value)
})

function selectAnswer(selected: string) {
  if (!currentQuestion.value) return
  const correct = currentQuestion.value.answer
  quizStore.answerQuestion(selected, correct)
  if (quizStore.currentQuestionIndex >= 10) endQuiz()
}

function endQuiz() {
  if (interval.value) clearInterval(interval.value)
}

async function saveAndBack() {
  try {
    isSaving.value = true
    saveError.value = ''
    console.log('Starting save process...')
    await quizStore.saveHistory()
    console.log('Save successful, navigating to dashboard...')
    router.push('/dashboard')
  } catch (error) {
    console.error('Failed to save quiz history:', error)
    saveError.value = error instanceof Error ? error.message : 'Failed to save quiz history'
    alert(`Error: ${saveError.value}`)
  } finally {
    isSaving.value = false
  }
}
</script>
