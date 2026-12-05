# Contributing

Thanks for looking at DeckWright. This file covers what the project expects from a contribution.

## Prerequisites

- Node 24 or newer
- npm 11 or newer
- A GitHub account with DCO signoff configured (`git config --global user.name` and `git config --global user.email` set)

## Local setup

```bash
git clone https://github.com/Aditya060806/deckwright.git
cd deckwright
npm install
```

## Scripts

- `npm run dev` for the local dev server.
- `npm run lint` for the ESLint flat config.
- `npm run format` and `npm run format:check` for Prettier.
- `npm run test` for a single Vitest run.
- `npm run test:watch` for a watching Vitest run.
- `npm run build` for a production build.
- `npm run preview` to serve the production build locally.

## The gate

Before opening a pull request, run these in order and confirm they pass:

1. `npm run lint`
2. `npm run test`
3. `npm run build`

The GitHub Actions workflow runs the same three steps on every push to `main` and on every pull request.

## DCO signoff

Every commit needs a `Signed-off-by:` trailer. Use `git commit -s` on every commit, not just the first one. If you miss one, amend the trailer back in with `git commit --amend -s` and force-push the branch.

## Branch and pull request guidance

- Branch names: `feature/<topic>`, `fix/<topic>`, `chore/<topic>`, `docs/<topic>`.
- Open pull requests against `main`.
- Keep the diff small. One concern per pull request.
- Use Conventional Commits for subjects: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `ci:`.

## Reporting a security issue

Open a private advisory on the GitHub repository rather than filing a public issue.
