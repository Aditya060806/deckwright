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
