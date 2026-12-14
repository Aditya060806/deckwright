// LLM adapter types. Week 2 widens the Provider union from Groq-only to four providers.

export type Provider = 'groq' | 'gemini' | 'openai' | 'ollama'

export type Role = 'system' | 'user' | 'assistant'

export interface Message {
  role: Role
  content: string
}

export interface ChatRequest {
  model: string
  messages: Message[]
  apiKey: string
  provider?: Provider
}

export interface ChatResponse {
  content: string
  model: string
  finishReason: string | null
}
