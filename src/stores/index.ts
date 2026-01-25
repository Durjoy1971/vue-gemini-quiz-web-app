import { defineStore } from 'pinia'
import { ref } from 'vue' // For reactive state in setup style if needed, but we'll stick to options with types
import { auth, db } from '@/services/firebase'
import { collection, addDoc, getDocs, query, where, type DocumentData } from 'firebase/firestore'
import { generateQuiz } from '@/services/gemini'

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface QuizQuestion {
  question: string
  options: string[]
  answer: string
  explanation: string
  topic?: string
}

interface QuizHistory {
  userId: string
  topic: string
  mode: string
  score: number
  date: Date
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)

  function setUser(newUser: User | null) {
    user.value = newUser
  }

  return { user, setUser }
})

export const useQuizStore = defineStore('quiz', () => {
  const currentQuiz = ref<QuizQuestion[]>([])
  const currentQuestionIndex = ref(0)
  const score = ref(0)
  const timer = ref(0) // in seconds
  const history = ref<QuizHistory[]>([])
  const currentMode = ref('')
  const currentTopic = ref('')

  async function generateNewQuiz(topic: string, mode: string) {
    currentQuiz.value = await generateQuiz(topic, mode)
    currentQuestionIndex.value = 0
    score.value = 0
    timer.value = 600 // 10 min default
    currentMode.value = mode
    currentTopic.value = topic
  }

  function answerQuestion(selected: string, correct: string) {
    if (selected === correct) score.value++
    currentQuestionIndex.value++
  }

  async function saveHistory() {
    if (!auth.currentUser) {
      console.error('Cannot save history: User not authenticated')
      throw new Error('User not authenticated')
    }
    
    console.log('Saving quiz history:', {
      userId: auth.currentUser.uid,
      topic: currentTopic.value,
      mode: currentMode.value,
      score: score.value
    })
    
    try {
      await addDoc(collection(db, 'quizHistory'), {
        userId: auth.currentUser.uid,
        topic: currentTopic.value || 'Unknown',
        mode: currentMode.value || 'Easy',
        score: score.value,
        date: new Date(),
      } as DocumentData)
      console.log('Quiz history saved successfully')
    } catch (error) {
      console.error('Error saving quiz history:', error)
      throw error
    }
  }

  async function loadHistory() {
    if (!auth.currentUser) return
    const q = query(collection(db, 'quizHistory'), where('userId', '==', auth.currentUser.uid))
    const snapshot = await getDocs(q)
    history.value = snapshot.docs.map((doc) => doc.data() as QuizHistory)
  }

  return {
    currentQuiz,
    currentQuestionIndex,
    score,
    timer,
    history,
    currentMode,
    currentTopic,
    generateNewQuiz,
    answerQuestion,
    saveHistory,
    loadHistory,
  }
})
