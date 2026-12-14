import type { Provider } from '../llm/types'

export interface ProviderConfig {
  apiKey: string
  model: string
}

export interface ProviderSettings {
  groq: ProviderConfig
  gemini: ProviderConfig
  openai: ProviderConfig
  ollama: ProviderConfig
}

export interface ProviderMeta {
  label: string
  modelPlaceholder: string
}

export const PROVIDERS: readonly Provider[] = ['groq', 'gemini', 'openai', 'ollama']

export const PROVIDER_META: Record<Provider, ProviderMeta> = {
  groq: { label: 'Groq', modelPlaceholder: 'llama-3.1-8b-instant' },
  gemini: { label: 'Gemini', modelPlaceholder: 'gemini-2.5-flash' },
  openai: { label: 'OpenAI', modelPlaceholder: 'gpt-4o-mini' },
  ollama: { label: 'Ollama', modelPlaceholder: 'llama3.1:8b' }
}

export function hasReadyKey(provider: Provider, config: ProviderConfig): boolean {
  if (provider === 'ollama') return true
  return config.apiKey.trim().length > 0
}
