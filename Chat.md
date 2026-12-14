# Chat

## Week 1 build log

- Build started: 2026-12-06.
- Plan file: `.agents/tasks/deckwright-week1/plan.md`.

## Decisions locked by the Week 1 brief

- App name: DeckWright.
- Repo: `Aditya060806/deckwright`.
- Production URL: `https://aditya060806.github.io/deckwright`.
- Provider priority: Groq first. Week 1 is Groq-only; Gemini, OpenAI, Claude, and Ollama land in Week 2.
- Six v1 slide types: `title`, `section`, `content`, `bullet-list`, `chart-bar`, `image`.
- Three v1 themes: `minimal`, `bold`, `brand`.
- Four built-in prompt presets: `pitchDeck`, `productLaunch`, `lecture`, `researchSummary`.
- Test stack: Vitest and React Testing Library.
- Styling: Tailwind 4 via `@tailwindcss/vite`.
- Linting: ESLint flat config and Prettier.
- Package manager: npm. No husky.
- License: MIT.
- Node 24, strict TypeScript with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.
- Groq API key storage: `localStorage` as plain text for Week 1. Week 2 upgrades to AES-GCM with a passphrase; the vault is not pre-built.
- DCO signoff on every commit via `git commit -s`.
- No committed Groq API key anywhere in the repo.

## Week 2 build log

- Date: 2026-12-15.
- Landed: multi-provider adapter (Groq, Gemini, OpenAI, Ollama) behind a switch router, AES-GCM settings vault with PBKDF2-SHA-256, SettingsPanel component with per-provider status dots and a lock badge, README Why section rewritten as a product pitch, and logo v1 refined from concept 2.
- Test count delta: 4 to 13.
- Open items for Week 3: DeckSpec zod schema, system prompt, repair loop.
