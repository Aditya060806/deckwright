import type { ChatRequest, ChatResponse } from './types'

// Ollama is keyless: the local daemon trusts loopback requests, so req.apiKey is ignored.
const OLLAMA_CHAT_URL = 'http://localhost:11434/api/chat'

export class OllamaError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'OllamaError'
    this.status = status
  }
}

interface OllamaMessage {
  role?: string
  content?: string | null
}

interface OllamaResponseBody {
  model?: string
  message?: OllamaMessage
  done_reason?: string | null
}

export async function chat(req: ChatRequest): Promise<ChatResponse> {
  const { model, messages } = req

  let res: Response
  try {
    res = await fetch(OLLAMA_CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, stream: false })
    })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    throw new OllamaError(0, `Ollama unreachable at localhost:11434: ${detail}`)
  }

  if (!res.ok) {
    const bodyText = await res.text().catch(() => '')
    const excerpt = bodyText.slice(0, 500)
    throw new OllamaError(res.status, `Ollama request failed with ${res.status}: ${excerpt}`)
  }

  const data = (await res.json()) as OllamaResponseBody
  const content = data.message?.content ?? ''
  const finishReason = data.done_reason ?? null
  const returnedModel = data.model ?? model

  return { content, model: returnedModel, finishReason }
}
