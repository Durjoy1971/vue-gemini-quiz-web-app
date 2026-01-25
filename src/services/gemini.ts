import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string

const genAI = new GoogleGenerativeAI(apiKey)

export interface QuizQuestion {
  question: string
  options: string[]
  answer: string
  explanation: string
}

async function generateQuiz(topic: string, mode: string, numQuestions = 10): Promise<QuizQuestion[]> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' })
  const prompt = `Generate ${numQuestions} multiple-choice quiz questions on ${topic} for DSA or analytical knowledge in ${mode} difficulty. Each question should have: question text, 4 options (A-D), correct answer (e.g., A), and a brief explanation. Format as JSON array of objects: [{question: "...", options: ["A: ...", "B: ...", "C: ...", "D: ..."], answer: "A", explanation: "..."}]`

  const result = await model.generateContent(prompt)
  const response = result.response
  return JSON.parse(response.text())
}

export { generateQuiz }
