import type { FormEvent } from 'react'
import type { Provider } from '../llm/types'
import {
  PROVIDER_META,
  PROVIDERS,
  hasReadyKey,
  type ProviderConfig,
  type ProviderSettings
} from './providers'

export interface SettingsPanelProps {
  settings: ProviderSettings
  activeProvider: Provider
  passphrase: string
  loading: boolean
  locked: boolean
  errorMessage: string | null
  savedMessage: string | null
  onSettingsChange: (next: ProviderSettings) => void
  onActiveProviderChange: (next: Provider) => void
  onPassphraseChange: (next: string) => void
  onSave: () => void
  onUnlock: () => void
}

const labelClass = 'block text-sm font-medium text-gray-900'
const inputClass =
  'w-full rounded border border-gray-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
const buttonClass =
  'rounded bg-black px-4 py-2 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60'

export function SettingsPanel(props: SettingsPanelProps) {
  const {
    settings,
    activeProvider,
    passphrase,
    loading,
    locked,
    errorMessage,
    savedMessage,
    onSettingsChange,
    onActiveProviderChange,
    onPassphraseChange,
    onSave,
    onUnlock
  } = props

  const activeMeta = PROVIDER_META[activeProvider]
  const activeConfig = settings[activeProvider]
  const submitLabel = locked ? 'Unlock' : 'Save'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked) onUnlock()
    else onSave()
  }

  function updateActiveConfig(next: Partial<ProviderConfig>) {
    onSettingsChange({
      ...settings,
      [activeProvider]: { ...activeConfig, ...next }
    })
  }

  return (
    <section aria-labelledby="settings-heading" className="mb-8 max-w-full">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 id="settings-heading" className="text-lg font-semibold">
          Settings
        </h2>
        {locked ? (
          <span
            data-testid="locked-badge"
            className="rounded bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800"
          >
            Locked
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="passphrase" className={labelClass}>
            Passphrase
          </label>
          <input
            id="passphrase"
            name="passphrase"
            type="password"
            autoComplete="off"
            className={inputClass}
            value={passphrase}
            onChange={(e) => onPassphraseChange(e.target.value)}
            placeholder={locked ? 'Enter your passphrase to unlock' : 'Pick a passphrase'}
          />
        </div>

        <fieldset className="space-y-1" disabled={locked}>
          <legend className={labelClass}>Provider</legend>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-2">
            {PROVIDERS.map((p) => {
              const ready = hasReadyKey(p, settings[p])
              const isActive = p === activeProvider
              const dotColor = ready ? 'bg-green-600' : 'bg-gray-300'
              const pulse = loading && isActive ? ' animate-pulse ring-2 ring-blue-400' : ''
              return (
                <label
                  key={p}
                  className="flex items-center gap-2 text-sm text-gray-900"
                  htmlFor={`provider-${p}`}
                >
                  <input
                    id={`provider-${p}`}
                    type="radio"
                    name="active-provider"
                    value={p}
                    checked={isActive}
                    onChange={() => onActiveProviderChange(p)}
                    className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  />
                  <span>{PROVIDER_META[p].label}</span>
                  <span
                    aria-hidden="true"
                    data-testid={`dot-${p}`}
                    className={`inline-block h-2.5 w-2.5 rounded-full ${dotColor}${pulse}`}
                  />
                  <span className="sr-only">{ready ? 'configured' : 'not configured'}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="provider-key" className={labelClass}>
            {activeMeta.label} API key
          </label>
          <input
            id="provider-key"
            name="provider-key"
            type="password"
            autoComplete="off"
            className={inputClass}
            value={activeConfig.apiKey}
            onChange={(e) => updateActiveConfig({ apiKey: e.target.value })}
            placeholder={
              activeProvider === 'ollama' ? 'Not required for local Ollama' : 'Paste your key here'
            }
            disabled={locked}
          />
        </div>

        <div>
          <label htmlFor="provider-model" className={labelClass}>
            {activeMeta.label} model
          </label>
          <input
            id="provider-model"
            name="provider-model"
            type="text"
            autoComplete="off"
            className={inputClass}
            value={activeConfig.model}
            onChange={(e) => updateActiveConfig({ model: e.target.value })}
            placeholder={activeMeta.modelPlaceholder}
            disabled={locked}
          />
        </div>

        <div
          aria-live="polite"
          data-testid="settings-status"
          className="min-h-[1.25rem] text-sm"
        >
          {errorMessage ? <span className="text-red-700">{errorMessage}</span> : null}
          {!errorMessage && savedMessage ? (
            <span className="text-green-700">{savedMessage}</span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className={buttonClass}
            disabled={passphrase.trim().length === 0}
          >
            {submitLabel}
          </button>
          <span className="text-xs text-gray-600">
            {locked
              ? 'Enter your passphrase to unlock settings.'
              : 'Saved vault lives in this browser only.'}
          </span>
        </div>
      </form>
    </section>
  )
}
