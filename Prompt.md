# Prompt

I want DeckWright to be the last tool a user reaches for when they need a slide deck fast. The pattern that breaks today's chatbots is that they return prose glued into slide-shaped layouts, charts as sentences, and a markdown blob that will not open in PowerPoint. The user still has to redo the formatting.

My approach is to force the model to return a schema-validated DeckSpec JSON, then render it with a deterministic React renderer, then export to PPTX with pptxgenjs. The schema carries slide types, theme, and chart data, so repair is a local JSON pass and not another LLM call.

DeckWright runs entirely in the browser. Keys live in localStorage. There is no server.

Three non-goals for v1:

1. No server, no backend, no shared account.
2. No user authentication or cross-device sync.
3. No shared storage. Each browser keeps its own drafts.

Week 1 is the scaffold and the Groq-only adapter. Week 4 is the first end-to-end brief, preview, and PPTX path.
