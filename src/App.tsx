import { useState, type FormEvent } from 'react'
import { chat, GroqError } from './llm/groq'

const STORAGE_KEY = 'deckwright.groq.apiKey'
const DEFAULT_MODEL = 'llama-3.1-8b-instant'

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'response'; text: string }
  | { kind: 'error'; message: string }

function readStoredKey(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

function App() {
  const [apiKeyInput, setApiKeyInput] = useState('')
  const [keySaved, setKeySaved] = useState(() => readStoredKey().length > 0)
  const [prompt, setPrompt] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  function handleSaveKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = apiKeyInput.trim()
    if (trimmed.length === 0) return
    try {
      window.localStorage.setItem(STORAGE_KEY, trimmed)
      setApiKeyInput('')
      setKeySaved(true)
    } catch {
      setStatus({ kind: 'error', message: 'Could not write to localStorage.' })
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const storedKey = readStoredKey()
    if (storedKey.length === 0) {
      setStatus({ kind: 'error', message: 'Add a Groq API key first.' })
      return
    }
    if (prompt.trim().length === 0) {
      setStatus({ kind: 'error', message: 'Enter a prompt before submitting.' })
      return
    }
    setStatus({ kind: 'loading' })
    try {
      const result = await chat({
        model: DEFAULT_MODEL,
        messages: [{ role: 'user', content: prompt }],
        apiKey: storedKey
      })
      setStatus({ kind: 'response', text: result.content })
    } catch (err) {
      const message =
        err instanceof GroqError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Unknown error calling Groq.'
      setStatus({ kind: 'error', message })
    }
  }

  const responseText =
    status.kind === 'idle'
      ? 'idle'
      : status.kind === 'loading'
        ? 'loading'
        : status.kind === 'response'
          ? status.text
          : status.message

  const labelClass = 'block text-sm font-medium text-gray-900'
  const inputClass =
    'w-full rounded border border-gray-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
  const buttonClass =
    'rounded bg-black px-4 py-2 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <main className="max-w-2xl mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">DeckWright</h1>
        <p className="text-sm text-gray-600">
          Week 1 scaffold. One prompt, one Groq call, one raw response.
        </p>
      </header>

      <section aria-labelledby="settings-heading" className="mb-8">
        <h2 id="settings-heading" className="text-lg font-semibold mb-2">
          Settings
        </h2>
        <form onSubmit={handleSaveKey} className="space-y-2">
          <label htmlFor="groq-key" className={labelClass}>
            Groq API key
          </label>
          <input
            id="groq-key"
            name="groq-key"
            type="password"
            autoComplete="off"
            className={inputClass}
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder={keySaved ? 'Key is saved. Paste a new one to replace it.' : 'gsk_...'}
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className={buttonClass}
              disabled={apiKeyInput.trim().length === 0}
            >
              Save key
            </button>
            {keySaved ? (
              <span className="text-xs text-green-700" aria-live="polite">
                Key stored in this browser.
              </span>
            ) : (
              <span className="text-xs text-gray-600">Stored in localStorage on Save key.</span>
            )}
          </div>
        </form>
      </section>

      <section aria-labelledby="prompt-heading">
        <h2 id="prompt-heading" className="text-lg font-semibold mb-2">
          Prompt
        </h2>
        <form onSubmit={handleSubmit} className="space-y-2">
          <label htmlFor="prompt" className={labelClass}>
            Prompt
          </label>
          <textarea
            id="prompt"
            name="prompt"
            rows={5}
            className={inputClass}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Groq anything."
          />
          <button type="submit" className={buttonClass} disabled={status.kind === 'loading'}>
            {status.kind === 'loading' ? 'Working...' : 'Submit'}
          </button>
        </form>
      </section>

      <section
        aria-live="polite"
        role="status"
        aria-labelledby="response-heading"
        className="mt-6 rounded border border-gray-200 bg-gray-50 p-4"
      >
        <h2
          id="response-heading"
          className="text-sm font-semibold uppercase tracking-wide text-gray-600"
        >
          Response
        </h2>
        <pre className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-900">
          {responseText}
        </pre>
      </section>
    </main>
  )
}

export default App
