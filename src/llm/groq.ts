import type { ChatRequest, ChatResponse } from './types'

const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions'

export class GroqError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'GroqError'
    this.status = status
  }
}

interface GroqChoiceMessage {
  content?: string | null
}

interface GroqChoice {
  message?: GroqChoiceMessage
  finish_reason?: string | null
}

interface GroqResponseBody {
  choices?: GroqChoice[]
  model?: string
}

export async function chat(req: ChatRequest): Promise<ChatResponse> {
  const { model, messages, apiKey } = req

  const res = await fetch(GROQ_CHAT_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ model, messages, stream: false })
  })

  if (!res.ok) {
    const bodyText = await res.text().catch(() => '')
    const excerpt = bodyText.slice(0, 500)
    throw new GroqError(res.status, `Groq request failed with ${res.status}: ${excerpt}`)
  }

  const data = (await res.json()) as GroqResponseBody
  const firstChoice = data.choices?.[0]
  const content = firstChoice?.message?.content ?? ''
  const finishReason = firstChoice?.finish_reason ?? null
  const returnedModel = data.model ?? model

  return { content, model: returnedModel, finishReason }
}
