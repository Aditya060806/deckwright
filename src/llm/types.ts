// LLM adapter types. Week 1 ships Groq only; the Provider union widens in Week 2.

export type Provider = 'groq'

export type Role = 'system' | 'user' | 'assistant'

export interface Message {
  role: Role
  content: string
}

export interface ChatRequest {
  model: string
  messages: Message[]
  apiKey: string
}

export interface ChatResponse {
  content: string
  model: string
  finishReason: string | null
}
