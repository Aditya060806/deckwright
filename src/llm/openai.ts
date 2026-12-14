import type { ChatRequest, ChatResponse } from './types'

const OPENAI_CHAT_URL = 'https://api.openai.com/v1/chat/completions'

export class OpenAIError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'OpenAIError'
    this.status = status
  }
}

interface OpenAIChoiceMessage {
  content?: string | null
}

interface OpenAIChoice {
  message?: OpenAIChoiceMessage
  finish_reason?: string | null
}

interface OpenAIResponseBody {
  choices?: OpenAIChoice[]
  model?: string
}

export async function chat(req: ChatRequest): Promise<ChatResponse> {
  const { model, messages, apiKey } = req

  const res = await fetch(OPENAI_CHAT_URL, {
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
    throw new OpenAIError(res.status, `OpenAI request failed with ${res.status}: ${excerpt}`)
  }

  const data = (await res.json()) as OpenAIResponseBody
  const firstChoice = data.choices?.[0]
  const content = firstChoice?.message?.content ?? ''
  const finishReason = firstChoice?.finish_reason ?? null
  const returnedModel = data.model ?? model

  return { content, model: returnedModel, finishReason }
}
