import { useEffect, useState, type FormEvent } from 'react'
import { chat, GroqError } from './llm/router'
import type { Provider } from './llm/types'
import { SettingsPanel } from './settings/SettingsPanel'
import { PROVIDER_META, type ProviderSettings } from './settings/providers'
import { decryptJSON, encryptJSON, VaultError } from './settings/vault'

const VAULT_STORAGE_KEY = 'deckwright.settings.encrypted'

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'response'; text: string }
  | { kind: 'error'; message: string }

const DEFAULT_SETTINGS: ProviderSettings = {
  groq: { apiKey: '', model: PROVIDER_META.groq.modelPlaceholder },
  gemini: { apiKey: '', model: PROVIDER_META.gemini.modelPlaceholder },
  openai: { apiKey: '', model: PROVIDER_META.openai.modelPlaceholder },
  ollama: { apiKey: '', model: PROVIDER_META.ollama.modelPlaceholder }
}

function readEncryptedBlob(): string | null {
  try {
    return window.localStorage.getItem(VAULT_STORAGE_KEY)
  } catch {
    return null
  }
}

export interface AppProps {
  initialSettings?: ProviderSettings
  initialPassphrase?: string
  initialActiveProvider?: Provider
}

function App(props: AppProps = {}) {
  const { initialSettings, initialPassphrase = '', initialActiveProvider = 'groq' } = props

  const [settings, setSettings] = useState<ProviderSettings>(
    initialSettings ?? DEFAULT_SETTINGS
  )
  const [activeProvider, setActiveProvider] = useState<Provider>(initialActiveProvider)
  const [passphrase, setPassphrase] = useState(initialPassphrase)
  const [locked, setLocked] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  // On mount, check for a stored encrypted blob. Tests that pass initialSettings bypass this path.
  useEffect(() => {
    if (initialSettings) return
    const ct = readEncryptedBlob()
    if (ct && ct.length > 0) setLocked(true)
  }, [initialSettings])

  function handlePassphraseChange(next: string) {
    setPassphrase(next)
    if (settingsError) setSettingsError(null)
  }

  function handleActiveProviderChange(next: Provider) {
    setActiveProvider(next)
    setSavedMessage(null)
  }

  function handleSettingsChange(next: ProviderSettings) {
    setSettings(next)
    setSavedMessage(null)
  }

  async function handleSave() {
    if (passphrase.trim().length === 0) {
      setSettingsError('Pick a passphrase before saving the vault.')
      return
    }
    try {
      const ct = await encryptJSON(settings, passphrase)
      window.localStorage.setItem(VAULT_STORAGE_KEY, ct)
      setSettingsError(null)
      setSavedMessage('Vault saved to this browser.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not save vault.'
      setSettingsError(message)
      setSavedMessage(null)
    }
  }

  async function handleUnlock() {
    const ct = readEncryptedBlob()
    if (!ct) {
      setLocked(false)
      return
    }
    try {
      const next = await decryptJSON<ProviderSettings>(ct, passphrase)
      setSettings(next)
      setLocked(false)
      setSettingsError(null)
      setSavedMessage('Vault unlocked.')
    } catch (err) {
      if (err instanceof VaultError) {
        setSettingsError('Could not unlock settings. Check the passphrase.')
      } else {
        const message = err instanceof Error ? err.message : 'Could not unlock settings.'
        setSettingsError(message)
      }
      setSavedMessage(null)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked) {
      setStatus({
        kind: 'error',
        message: 'Settings are locked. Enter the passphrase first.'
      })
      return
    }
    const activeConfig = settings[activeProvider]
    if (activeProvider !== 'ollama' && activeConfig.apiKey.trim().length === 0) {
      setStatus({ kind: 'error', message: `Add a ${PROVIDER_META[activeProvider].label} API key first.` })
      return
    }
    if (prompt.trim().length === 0) {
      setStatus({ kind: 'error', message: 'Enter a prompt before submitting.' })
      return
    }
    setStatus({ kind: 'loading' })
    try {
      const result = await chat({
        provider: activeProvider,
        model: activeConfig.model,
        messages: [{ role: 'user', content: prompt }],
        apiKey: activeConfig.apiKey
      })
      setStatus({ kind: 'response', text: result.content })
    } catch (err) {
      const message =
        err instanceof GroqError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Unknown error calling the provider.'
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
          Pick a provider, save your keys to an encrypted vault, then ask for a response.
        </p>
      </header>

      <SettingsPanel
        settings={settings}
        activeProvider={activeProvider}
        passphrase={passphrase}
        loading={status.kind === 'loading'}
        locked={locked}
        errorMessage={settingsError}
        savedMessage={savedMessage}
        onSettingsChange={handleSettingsChange}
        onActiveProviderChange={handleActiveProviderChange}
        onPassphraseChange={handlePassphraseChange}
        onSave={handleSave}
        onUnlock={handleUnlock}
      />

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
            placeholder="Ask the active provider anything."
          />
          <button
            type="submit"
            className={buttonClass}
            disabled={status.kind === 'loading' || locked}
            aria-disabled={locked ? 'true' : undefined}
            title={locked ? 'Unlock the vault first.' : undefined}
          >
            {status.kind === 'loading' ? 'Working...' : 'Submit'}
          </button>
        </form>
      </section>

      <section
        aria-live="polite"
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
