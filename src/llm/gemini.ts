import { GoogleGenAI } from '@google/genai'
import type { ChatRequest, ChatResponse, Message, Role } from './types'

export class GeminiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'GeminiError'
    this.status = status
  }
}

interface GeminiSdkError {
  status?: number
  message?: string
}

interface GeminiContentPart {
  text: string
}

interface GeminiContent {
  role: string
  parts: GeminiContentPart[]
}

interface GeminiResponseLike {
  text?: string
  candidates?: Array<{
    finishReason?: string | null
    content?: { role?: string; parts?: GeminiContentPart[] }
  }>
  modelVersion?: string
}

function roleToSdkRole(role: Role): string {
  if (role === 'assistant') return 'model'
  if (role === 'system') return 'system'
  return 'user'
}

function messagesToContents(messages: Message[]): GeminiContent[] {
  return messages.map((m) => ({
    role: roleToSdkRole(m.role),
    parts: [{ text: m.content }]
  }))
}

function extractText(response: GeminiResponseLike): string {
  if (typeof response.text === 'string') return response.text
  const firstCandidate = response.candidates?.[0]
  const parts = firstCandidate?.content?.parts ?? []
  return parts.map((p) => p.text ?? '').join('')
}

export async function chat(req: ChatRequest): Promise<ChatResponse> {
  const { model, messages, apiKey } = req
  const ai = new GoogleGenAI({ apiKey })

  try {
    const response = (await ai.models.generateContent({
      model,
      contents: messagesToContents(messages)
    })) as GeminiResponseLike
    const content = extractText(response)
    const finishReason = response.candidates?.[0]?.finishReason ?? null
    return { content, model, finishReason }
  } catch (err) {
    const info = (err ?? {}) as GeminiSdkError
    const status = typeof info.status === 'number' ? info.status : 0
    const detail = typeof info.message === 'string' ? info.message : 'Gemini request failed'
    throw new GeminiError(status, `Gemini request failed with ${status}: ${detail}`)
  }
}
