import { afterEach, describe, expect, it, vi } from 'vitest'
import { chat, OllamaError } from './ollama'
import type { ChatRequest } from './types'

const baseRequest: ChatRequest = {
  model: 'llama3.1:8b',
  messages: [{ role: 'user', content: 'hi' }],
  apiKey: ''
}

describe('ollama.chat', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed content on a success response and sends no Authorization header', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        model: 'llama3.1:8b',
        message: { role: 'assistant', content: 'hello from ollama' },
        done_reason: 'stop'
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await chat(baseRequest)

    expect(result).toEqual({
      content: 'hello from ollama',
      model: 'llama3.1:8b',
      finishReason: 'stop'
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('http://localhost:11434/api/chat')
    const headers = init.headers as Record<string, string>
    expect(headers.Authorization).toBeUndefined()
    expect(headers['Content-Type']).toBe('application/json')
  })

  it('throws OllamaError with status 0 when the local daemon is unreachable', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('fetch failed'))
    vi.stubGlobal('fetch', fetchMock)

    let caught: unknown
    try {
      await chat(baseRequest)
    } catch (err) {
      caught = err
    }
    expect(caught).toBeInstanceOf(OllamaError)
    expect((caught as OllamaError).status).toBe(0)
    expect((caught as OllamaError).message).toContain('localhost:11434')
  })
})
