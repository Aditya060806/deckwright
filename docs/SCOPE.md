# DeckWright v1 scope

This file names everything v1 ships and everything it does not. Anything not listed below is v2 or later.

## Layout

A single-page app with three panes:

1. Left pane: brief and prompt input.
2. Middle pane: DeckSpec editor (plain text in Week 1, upgraded in Week 2).
3. Right pane: slide preview.

Week 1 ships the prompt input and the response area only. The full three-pane layout lands in Week 2.

## Slide types

Six slide types in v1:

- `title`
- `section`
- `content`
- `bullet-list`
- `chart-bar`
- `image`

`chart-line` is deferred to Week 5. Image search and image upload also land in Week 5.

## Themes

Three themes in v1:

- `minimal`
- `bold`
- `brand` (reads a logo and a brand colour from Settings)

Themes land in Week 4.

## Prompt presets

Four built-in prompts in v1:

- `pitchDeck`
- `productLaunch`
- `lecture`
- `researchSummary`

The preset library lands in Week 7.

## Not in v1

- PPTX export beyond the deterministic renderer path. The export target is in scope but the shape lives as a Week 6 deliverable.
- Monaco editor. The Week 1 DeckSpec editor is a plain textarea; Week 2 upgrades it to CodeMirror.
- Charts beyond `chart-bar`.
- Image search integration (Unsplash or similar).
- WebLLM, Transformers.js, or any in-browser model fallback.
- Any provider other than Groq. The Provider union widens in Week 2 to add Gemini, OpenAI, and Ollama. Claude is deferred.
- Multi-provider router with failover.
- Presenter mode, speaker notes, F for fullscreen, arrow keys. These land in Week 8.
- Server, backend, account system, shared storage of any kind.
