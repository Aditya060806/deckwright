import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ProviderSettings } from './settings/providers'

vi.mock('./llm/router', () => ({
  chat: vi.fn().mockResolvedValue({
    content: 'mocked response',
    model: 'llama-3.1-8b-instant',
    finishReason: 'stop'
  }),
  GroqError: class GroqError extends Error {
    status: number
    constructor(status: number, message: string) {
      super(message)
      this.status = status
    }
  },
  GeminiError: class GeminiError extends Error {
    status: number
    constructor(status: number, message: string) {
      super(message)
      this.status = status
    }
  },
  OpenAIError: class OpenAIError extends Error {
    status: number
    constructor(status: number, message: string) {
      super(message)
      this.status = status
    }
  },
  OllamaError: class OllamaError extends Error {
    status: number
    constructor(status: number, message: string) {
      super(message)
      this.status = status
    }
  }
}))

import App from './App'

const TEST_SETTINGS: ProviderSettings = {
  groq: { apiKey: 'test-key', model: 'llama-3.1-8b-instant' },
  gemini: { apiKey: '', model: 'gemini-2.5-flash' },
  openai: { apiKey: '', model: 'gpt-4o-mini' },
  ollama: { apiKey: '', model: 'llama3.1:8b' }
}

describe('App home page', () => {
  afterEach(() => {
    window.localStorage.clear()
  })

  it('exposes the Groq API key input with its label', () => {
    render(<App initialSettings={TEST_SETTINGS} />)
    expect(screen.getByLabelText('Groq API key')).toBeInTheDocument()
  })

  it('submits the prompt and renders the mocked response inside the live region', async () => {
    const user = userEvent.setup()
    render(<App initialSettings={TEST_SETTINGS} />)

    const promptInput = screen.getByRole('textbox', { name: 'Prompt' })
    await user.type(promptInput, 'reply with pong')

    const submitButton = screen.getByRole('button', { name: 'Submit' })
    await user.click(submitButton)

    const responseText = await screen.findByText('mocked response')
    const liveRegion = responseText.closest('[aria-live="polite"]')
    expect(liveRegion).not.toBeNull()
    expect(liveRegion).toHaveTextContent('mocked response')
  })
})
