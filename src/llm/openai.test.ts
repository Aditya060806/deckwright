import { afterEach, describe, expect, it, vi } from 'vitest'
import { chat, OpenAIError } from './openai'
import type { ChatRequest } from './types'

const baseRequest: ChatRequest = {
  model: 'gpt-4o-mini',
  messages: [{ role: 'user', content: 'hi' }],
  apiKey: 'test-key'
}

describe('openai.chat', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed content on a 200 response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: 'hello from openai' }, finish_reason: 'stop' }],
        model: 'gpt-4o-mini'
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await chat(baseRequest)

    expect(result).toEqual({
      content: 'hello from openai',
      model: 'gpt-4o-mini',
      finishReason: 'stop'
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.openai.com/v1/chat/completions')
    const headers = init.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer test-key')
    expect(headers['Content-Type']).toBe('application/json')
  })

  it('throws OpenAIError with status 401 on an unauthorized response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => '{"error":{"message":"Invalid API key"}}'
    })
    vi.stubGlobal('fetch', fetchMock)

    let caught: unknown
    try {
      await chat(baseRequest)
    } catch (err) {
      caught = err
    }
    expect(caught).toBeInstanceOf(OpenAIError)
    expect((caught as OpenAIError).status).toBe(401)
    expect((caught as OpenAIError).message).toContain('401')
    expect((caught as OpenAIError).message).toContain('Invalid API key')
  })
})
