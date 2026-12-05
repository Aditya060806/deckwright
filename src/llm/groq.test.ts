import { afterEach, describe, expect, it, vi } from 'vitest'
import { chat, GroqError } from './groq'
import type { ChatRequest } from './types'

const baseRequest: ChatRequest = {
  model: 'llama-3.1-8b-instant',
  messages: [{ role: 'user', content: 'hi' }],
  apiKey: 'test-key'
}

describe('groq.chat', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed content on a 200 response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: 'hello' }, finish_reason: 'stop' }],
        model: 'llama-3.1-8b-instant'
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await chat(baseRequest)

    expect(result).toEqual({
      content: 'hello',
      model: 'llama-3.1-8b-instant',
      finishReason: 'stop'
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions')
    const headers = init.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer test-key')
    expect(headers['Content-Type']).toBe('application/json')
  })

  it('throws GroqError with status 401 on an unauthorized response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => 'invalid api key'
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(chat(baseRequest)).rejects.toMatchObject({
      name: 'GroqError',
      status: 401
    })

    const fetchMockAgain = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => 'invalid api key'
    })
    vi.stubGlobal('fetch', fetchMockAgain)
    let caught: unknown
    try {
      await chat(baseRequest)
    } catch (err) {
      caught = err
    }
    expect(caught).toBeInstanceOf(GroqError)
    expect((caught as GroqError).message).toContain('401')
  })
})
