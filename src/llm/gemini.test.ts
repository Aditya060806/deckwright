import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ChatRequest } from './types'

const generateContentMock = vi.fn()

vi.mock('@google/genai', () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: { generateContent: generateContentMock }
  }))
}))

import { chat, GeminiError } from './gemini'

const baseRequest: ChatRequest = {
  model: 'gemini-2.5-flash',
  messages: [{ role: 'user', content: 'hi' }],
  apiKey: 'test-key'
}

describe('gemini.chat', () => {
  afterEach(() => {
    generateContentMock.mockReset()
  })

  it('returns parsed content on a success response', async () => {
    generateContentMock.mockResolvedValueOnce({
      text: 'hello from gemini',
      candidates: [{ finishReason: 'STOP' }],
      modelVersion: 'gemini-2.5-flash'
    })

    const result = await chat(baseRequest)

    expect(result).toEqual({
      content: 'hello from gemini',
      model: 'gemini-2.5-flash',
      finishReason: 'STOP'
    })
    expect(generateContentMock).toHaveBeenCalledTimes(1)
    const call = generateContentMock.mock.calls[0]?.[0] as {
      model: string
      contents: Array<{ role: string; parts: Array<{ text: string }> }>
    }
    expect(call.model).toBe('gemini-2.5-flash')
    expect(call.contents[0]?.role).toBe('user')
    expect(call.contents[0]?.parts[0]?.text).toBe('hi')
  })

  it('throws GeminiError with status 401 on an auth fail', async () => {
    generateContentMock.mockRejectedValueOnce({ status: 401, message: 'invalid api key' })

    let caught: unknown
    try {
      await chat(baseRequest)
    } catch (err) {
      caught = err
    }
    expect(caught).toBeInstanceOf(GeminiError)
    expect((caught as GeminiError).status).toBe(401)
    expect((caught as GeminiError).message).toContain('401')
  })
})
