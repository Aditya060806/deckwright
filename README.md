# DeckWright

DeckWright turns a one-paragraph brief into a slide deck. An LLM writes a strict JSON DeckSpec, a React renderer paints the slides, and PPTX export lands in a later week. Everything runs in the browser.

Live site (published once the deploy workflow lands): https://aditya060806.github.io/deckwright/

## Why

The usual way to get a deck out of a chatbot is prose glued into layouts, charts described in text instead of drawn, and a markdown blob that does not open in PowerPoint. Users end up redoing the formatting. DeckWright forces the model to return a schema-validated DeckSpec and then renders it deterministically, so the formatting step is already done.

## What

Week 1 shipping scope:

- Vite + React 19 + TypeScript + Tailwind 4 scaffold.
- Groq-only LLM adapter that calls the OpenAI-compatible chat completions endpoint.
- Home page with a Groq API key input, a prompt input, a Submit button, and a response area.
- Groq API key stored in `localStorage` as plain text for Week 1. Week 2 upgrades it to AES-GCM with a passphrase.
- Vitest baseline: one adapter unit test with mocked `fetch` covering a 200 and a 401, and one home-page component test.
- GitHub Pages deploy workflow that runs lint, test, and build before deploying.

Full v1 scope (what ships before the GSoC 2027 application closes) lives in [`docs/SCOPE.md`](docs/SCOPE.md).

## How

Prerequisites: Node 24, npm 11.

```bash
git clone https://github.com/Aditya060806/deckwright.git
cd deckwright
npm install
npm run dev     # local dev server on http://localhost:5173/deckwright/
npm run lint    # ESLint flat config
npm run test    # Vitest, single run
npm run build   # Type check + Vite build into dist/
npm run preview # Serve the built app on http://localhost:4173/deckwright/
```

To call the live Groq API, open the app, paste a Groq API key into the Settings field, click Save key, type a prompt, and click Submit. The raw response text renders in the response area.

Contributions: see [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Every commit is DCO-signed with `git commit -s`.
