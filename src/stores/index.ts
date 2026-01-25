import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { auth, db } from '@/services/firebase'
import { onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider, type User as FirebaseUser } from 'firebase/auth'
import { collection, addDoc, getDocs, doc, getDoc, setDoc, query, where, type DocumentData } from 'firebase/firestore'
import { generateQuiz } from '@/services/gemini'

// ============ Types ============

export interface User {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
}

interface QuizQuestion {
  question: string
  options: string[]
  answer: string
  explanation: string
  topic?: string
}

interface QuizHistory {
  id?: string
  odid?: string // Original document ID for retakes
  userId: string
  topic: string
  mode: string
  score: number
  total: number
  retestScore?: number // Max score from retakes
  date: Date
  questions?: QuizQuestion[] // Store questions for review/retake
  userAnswers?: UserAnswer[] // Store user's answers
}

interface UserAnswer {
  questionIndex: number
  selectedAnswer: string
  correctAnswer: string
  isCorrect: boolean
  timeSpent: number
}

interface UserQuota {
  dailyQuizzes: number
  lastReset: Date
  limit: number
}

// ============ Auth Store ============

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isAuthReady = ref(false)
  const isLoading = ref(true)
  const error = ref<string | null>(null)

  // Computed properties
  const isAuthenticated = computed(() => !!user.value)
  const userDisplayName = computed(() => user.value?.displayName ?? 'User')
  const userEmail = computed(() => user.value?.email ?? '')
  const userPhotoURL = computed(() => user.value?.photoURL ?? '')

  // Initialize auth state listener
  function initializeAuthListener(): Promise<User | null> {
    return new Promise((resolve) => {
      onAuthStateChanged(
        auth,
        (firebaseUser: FirebaseUser | null) => {
          if (firebaseUser) {
            user.value = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
            }
          } else {
            user.value = null
          }
          isAuthReady.value = true
          isLoading.value = false
          resolve(user.value)
        },
        (err) => {
          error.value = err.message
          isAuthReady.value = true
          isLoading.value = false
          resolve(null)
        }
      )
    })
  }

  // Login with Google
  async function loginWithGoogle() {
    isLoading.value = true
    error.value = null

    try {
      const provider = new GoogleAuthProvider()
      const result = await signInWithPopup(auth, provider)
      user.value = {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL,
      }
      return { success: true, user: user.value }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed'
      error.value = errorMessage
      return { success: false, error: errorMessage }
    } finally {
      isLoading.value = false
    }
  }

  // Logout
  async function logout() {
    isLoading.value = true
    error.value = null

    try {
      await signOut(auth)
      user.value = null
      // Clear quiz state on logout
      localStorage.removeItem('quiz_state')
      return { success: true }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Logout failed'
      error.value = errorMessage
      return { success: false, error: errorMessage }
    } finally {
      isLoading.value = false
    }
  }

  // Clear error
  function clearError() {
    error.value = null
  }

  // Legacy setUser for compatibility
  function setUser(newUser: FirebaseUser | User | null) {
    if (newUser && 'uid' in newUser) {
      user.value = {
        uid: newUser.uid,
        email: newUser.email ?? null,
        displayName: newUser.displayName ?? null,
        photoURL: newUser.photoURL ?? null,
      }
    } else {
      user.value = null
    }
  }

  // ============ Quota Management ============
  const DAILY_LIMIT = 5 // Free tier: 5 quizzes per day
  const quota = ref<UserQuota>({
    dailyQuizzes: 0,
    lastReset: new Date(),
    limit: DAILY_LIMIT,
  })
  const isQuotaLoading = ref(false)

  const remainingQuota = computed(() => Math.max(0, quota.value.limit - quota.value.dailyQuizzes))
  const isQuotaExceeded = computed(() => quota.value.dailyQuizzes >= quota.value.limit)

  // Check if quota needs daily reset
  function needsReset(lastReset: Date): boolean {
    const now = new Date()
    const last = new Date(lastReset)
    return now.toDateString() !== last.toDateString()
  }

  // Fetch user's quota from Firestore
  async function fetchQuota() {
    if (!user.value) return
    
    isQuotaLoading.value = true
    try {
      const quotaRef = doc(db, 'userQuotas', user.value.uid)
      const quotaDoc = await getDoc(quotaRef)
      
      if (quotaDoc.exists()) {
        const data = quotaDoc.data()
        const lastReset = data.lastReset?.toDate?.() ?? new Date(data.lastReset)
        
        // Reset if new day
        if (needsReset(lastReset)) {
          quota.value = {
            dailyQuizzes: 0,
            lastReset: new Date(),
            limit: DAILY_LIMIT,
          }
          // Update Firestore with reset
          await setDoc(quotaRef, {
            dailyQuizzes: 0,
            lastReset: new Date(),
            limit: DAILY_LIMIT,
          })
        } else {
          quota.value = {
            dailyQuizzes: data.dailyQuizzes || 0,
            lastReset,
            limit: data.limit || DAILY_LIMIT,
          }
        }
      } else {
        // Create new quota document
        quota.value = {
          dailyQuizzes: 0,
          lastReset: new Date(),
          limit: DAILY_LIMIT,
        }
        await setDoc(quotaRef, quota.value)
      }
    } catch (err) {
      console.error('Error fetching quota:', err)
    } finally {
      isQuotaLoading.value = false
    }
  }

  // Increment quota after quiz generation
  async function incrementQuota() {
    if (!user.value) return
    
    try {
      const quotaRef = doc(db, 'userQuotas', user.value.uid)
      quota.value.dailyQuizzes++
      await setDoc(quotaRef, {
        dailyQuizzes: quota.value.dailyQuizzes,
        lastReset: quota.value.lastReset,
        limit: quota.value.limit,
      })
    } catch (err) {
      console.error('Error updating quota:', err)
    }
  }

  // Get time until quota resets (midnight)
  function getResetTime(): string {
    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    
    const diff = tomorrow.getTime() - now.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    return `${hours}h ${minutes}m`
  }

  return {
    // State
    user,
    isAuthReady,
    isLoading,
    error,
    quota,
    isQuotaLoading,

    // Computed
    isAuthenticated,
    userDisplayName,
    userEmail,
    userPhotoURL,
    remainingQuota,
    isQuotaExceeded,

    // Actions
    initializeAuthListener,
    loginWithGoogle,
    logout,
    clearError,
    setUser,
    fetchQuota,
    incrementQuota,
    getResetTime,
  }
})

// ============ Quiz Store ============

const QUIZ_STATE_KEY = 'quiz_state'

export const useQuizStore = defineStore('quiz', () => {
  // Quiz state
  const currentQuiz = ref<QuizQuestion[]>([])
  const currentQuestionIndex = ref(0)
  const score = ref(0)
  const timer = ref(0)
  const history = ref<QuizHistory[]>([])
  const currentMode = ref('')
  const currentTopic = ref('')
  const userAnswers = ref<UserAnswer[]>([])
  const questionStartTime = ref<number>(Date.now())
  const retakeFromId = ref<string | null>(null) // Track which quiz we're retaking

  // Timer state
  const timerInterval = ref<ReturnType<typeof setInterval> | null>(null)
  const isTimerRunning = ref(false)

  // Computed properties
  const formattedTime = computed(() => {
    const minutes = Math.floor(timer.value / 60)
    const seconds = timer.value % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  })

  const isTimeLow = computed(() => timer.value <= 60 && timer.value > 0)
  
  const isQuizComplete = computed(() => 
    currentQuiz.value.length > 0 && currentQuestionIndex.value >= currentQuiz.value.length
  )

  const currentQuestion = computed(() => 
    currentQuiz.value[currentQuestionIndex.value]
  )

  // Timer functions
  function startTimer() {
    if (timerInterval.value) return // Prevent duplicate intervals
    
    isTimerRunning.value = true
    timerInterval.value = setInterval(() => {
      if (timer.value > 0) {
        timer.value--
      } else {
        stopTimer()
      }
    }, 1000)
  }

  function stopTimer() {
    if (timerInterval.value) {
      clearInterval(timerInterval.value)
      timerInterval.value = null
    }
    isTimerRunning.value = false
  }

  function resetTimer(seconds = 600) {
    stopTimer()
    timer.value = seconds
  }

  // Quiz state persistence
  function saveQuizState() {
    if (currentQuiz.value.length > 0) {
      localStorage.setItem(QUIZ_STATE_KEY, JSON.stringify({
        currentQuiz: currentQuiz.value,
        currentQuestionIndex: currentQuestionIndex.value,
        score: score.value,
        timer: timer.value,
        currentTopic: currentTopic.value,
        currentMode: currentMode.value,
        userAnswers: userAnswers.value,
        savedAt: Date.now(),
      }))
    }
  }

  function restoreQuizState(): boolean {
    const saved = localStorage.getItem(QUIZ_STATE_KEY)
    if (!saved) return false

    try {
      const parsed = JSON.parse(saved)
      // Only restore if saved within 1 hour
      if (Date.now() - parsed.savedAt > 3600000) {
        clearQuizState()
        return false
      }
      currentQuiz.value = parsed.currentQuiz
      currentQuestionIndex.value = parsed.currentQuestionIndex
      score.value = parsed.score
      timer.value = parsed.timer
      currentTopic.value = parsed.currentTopic
      currentMode.value = parsed.currentMode
      userAnswers.value = parsed.userAnswers || []
      return true
    } catch {
      clearQuizState()
      return false
    }
  }

  function clearQuizState() {
    localStorage.removeItem(QUIZ_STATE_KEY)
  }

  // Watch for changes and persist
  watch(
    [currentQuiz, currentQuestionIndex, score, timer, userAnswers],
    () => {
      if (currentQuiz.value.length > 0 && !isQuizComplete.value) {
        saveQuizState()
      }
    },
    { deep: true }
  )

  // Quiz functions
  async function generateNewQuiz(topic: string, mode: string, questionCount = 10) {
    // Clear previous state
    clearQuizState()
    userAnswers.value = []
    retakeFromId.value = null // Not a retake
    
    const questions = await generateQuiz(topic, mode, questionCount)
    currentQuiz.value = questions
    currentQuestionIndex.value = 0
    score.value = 0
    // Set timer based on question count (1 min per question)
    timer.value = questionCount * 60
    currentMode.value = mode
    currentTopic.value = topic
    questionStartTime.value = Date.now()
  }

  function answerQuestion(selected: string, correct: string) {
    const timeSpent = Math.floor((Date.now() - questionStartTime.value) / 1000)
    const isCorrect = selected === correct
    
    // Track the answer
    userAnswers.value.push({
      questionIndex: currentQuestionIndex.value,
      selectedAnswer: selected,
      correctAnswer: correct,
      isCorrect,
      timeSpent,
    })
    
    if (isCorrect) score.value++
    currentQuestionIndex.value++
    questionStartTime.value = Date.now() // Reset for next question
  }

  function getAnswerReview() {
    return currentQuiz.value.map((q, index) => ({
      question: q.question,
      options: q.options,
      explanation: q.explanation,
      userAnswer: userAnswers.value[index]?.selectedAnswer,
      correctAnswer: q.answer,
      isCorrect: userAnswers.value[index]?.isCorrect ?? false,
      timeSpent: userAnswers.value[index]?.timeSpent ?? 0,
    }))
  }

  function resetQuiz() {
    stopTimer()
    currentQuiz.value = []
    currentQuestionIndex.value = 0
    score.value = 0
    timer.value = 0
    userAnswers.value = []
    clearQuizState()
  }

  async function saveHistory() {
    if (!auth.currentUser) {
      console.error('Cannot save history: User not authenticated')
      throw new Error('User not authenticated')
    }

    try {
      // Check if this is a retake
      if (retakeFromId.value) {
        // Update the original quiz's retestScore with the best score
        const originalRef = doc(db, 'quizHistory', retakeFromId.value)
        const originalDoc = await getDoc(originalRef)
        
        if (originalDoc.exists()) {
          const originalData = originalDoc.data()
          const currentRetestScore = originalData.retestScore || 0
          const newBestScore = Math.max(currentRetestScore, score.value)
          
          // Update only the retestScore field
          await setDoc(originalRef, {
            ...originalData,
            retestScore: newBestScore,
          })
        }
        
        // Clear retake tracking
        retakeFromId.value = null
      } else {
        // New quiz - create a new document
        await addDoc(collection(db, 'quizHistory'), {
          userId: auth.currentUser.uid,
          topic: currentTopic.value || 'Unknown',
          mode: currentMode.value || 'Easy',
          score: score.value,
          total: currentQuiz.value.length || 10,
          date: new Date(),
          questions: currentQuiz.value,
          userAnswers: userAnswers.value,
        } as DocumentData)
      }
      
      // Clear saved state after successful save
      clearQuizState()
    } catch (error) {
      console.error('Error saving quiz history:', error)
      throw error
    }
  }

  async function loadHistory() {
    if (!auth.currentUser) return
    
    const q = query(
      collection(db, 'quizHistory'), 
      where('userId', '==', auth.currentUser.uid)
    )
    const snapshot = await getDocs(q)
    
    history.value = snapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        userId: data.userId,
        topic: data.topic,
        mode: data.mode,
        score: data.score,
        total: data.total || 10,
        retestScore: data.retestScore,
        // Convert Firestore Timestamp to JS Date
        date: data.date?.toDate?.() ?? new Date(data.date),
        questions: data.questions || [],
        userAnswers: data.userAnswers || [],
      } as QuizHistory
    })
  }

  // Load a quiz from history for retake
  function loadQuizFromHistory(historyItem: QuizHistory) {
    if (!historyItem.questions || historyItem.questions.length === 0) {
      throw new Error('This quiz cannot be retaken - questions not saved')
    }
    
    currentQuiz.value = historyItem.questions
    currentQuestionIndex.value = 0
    score.value = 0
    timer.value = historyItem.questions.length * 60 // 1 min per question
    currentMode.value = historyItem.mode
    currentTopic.value = historyItem.topic
    userAnswers.value = []
    questionStartTime.value = Date.now()
    retakeFromId.value = historyItem.id || null // Track which quiz we're retaking
  }

  // Get specific history item for review
  function getHistoryItem(id: string): QuizHistory | undefined {
    return history.value.find(h => h.id === id)
  }

  return {
    // State
    currentQuiz,
    currentQuestionIndex,
    score,
    timer,
    history,
    currentMode,
    currentTopic,
    userAnswers,
    isTimerRunning,

    // Computed
    formattedTime,
    isTimeLow,
    isQuizComplete,
    currentQuestion,

    // Timer actions
    startTimer,
    stopTimer,
    resetTimer,

    // Quiz actions
    generateNewQuiz,
    answerQuestion,
    getAnswerReview,
    resetQuiz,
    saveHistory,
    loadHistory,
    loadQuizFromHistory,
    getHistoryItem,
    restoreQuizState,
    clearQuizState,
  }
})
