import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string

const genAI = new GoogleGenerativeAI(apiKey)

export interface QuizQuestion {
  question: string
  options: string[]
  answer: string
  explanation: string
}

async function generateQuiz(
  topic: string,
  mode: string,
  numQuestions = 10,
): Promise<QuizQuestion[]> {
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash-lite',
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            question: { type: SchemaType.STRING },
            options: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
              minItems: 4,
              maxItems: 4,
            },
            answer: {
              type: SchemaType.STRING,
              format: 'enum',
              enum: ['A', 'B', 'C', 'D'],
            },
            explanation: { type: SchemaType.STRING },
          },
          required: ['question', 'options', 'answer', 'explanation'],
        },
      },
    },
  })

  const prompt = `Generate ${numQuestions} multiple-choice quiz questions on "${topic}" for DSA or analytical knowledge at "${mode}" difficulty. Each question must have exactly 4 options formatted as "A: option text", "B: option text", "C: option text", "D: option text".`

  const result = await model.generateContent(prompt)
  const responseText = result.response.text()
  return JSON.parse(responseText) as QuizQuestion[]
}

export { generateQuiz }
