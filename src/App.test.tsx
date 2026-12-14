import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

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
  }
}))

import App from './App'

describe('App home page', () => {
  beforeEach(() => {
    window.localStorage.setItem('deckwright.groq.apiKey', 'test-key')
  })

  it('exposes the Groq API key input with its label', () => {
    render(<App />)
    expect(screen.getByLabelText('Groq API key')).toBeInTheDocument()
  })

  it('submits the prompt and renders the mocked response inside the live region', async () => {
    const user = userEvent.setup()
    render(<App />)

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
