import type { ChatRequest, ChatResponse } from './types'
import * as groq from './groq'
import * as gemini from './gemini'
import * as openai from './openai'
import * as ollama from './ollama'

export { GroqError } from './groq'
export { GeminiError } from './gemini'
export { OpenAIError } from './openai'
export { OllamaError } from './ollama'

export async function chat(req: ChatRequest): Promise<ChatResponse> {
  const provider = req.provider ?? 'groq'
  switch (provider) {
    case 'groq':
      return groq.chat(req)
    case 'gemini':
      return gemini.chat(req)
    case 'openai':
      return openai.chat(req)
    case 'ollama':
      return ollama.chat(req)
    default: {
      const _exhaustive: never = provider
      return _exhaustive
    }
  }
}
