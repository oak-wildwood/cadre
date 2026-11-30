# 0012 — GitHub Pages is the only public site; no Vercel previews

**Status:** accepted (Oak, 2026-11-30, on merge)
**Date:** 2026-11-30
**Issue:** #81. Supersedes the Vercel half of [0004](0004-public-site-hosting.md); the GitHub
Pages half stands.

Cadre's public site is `main` built by the Pages workflow and served at
<https://oak-wildwood.github.io/cadre/>, and nothing else. Vercel PR previews are dropped and
`vercel.json` disables every Git-triggered Vercel deployment. The owner doesn't need previews,
and 0004's own worry came true: Pages was never switched on, so the only live copy was a Vercel
production deploy frozen at 2026-09-17, still saying "pre-alpha", and the repo's website link
pointed at it. One host means one copy of the site to keep current, and one fewer third-party
build service handling the code (the hosting instinct behind rows A3 and A8 of
`docs/threat-model.md`).

## Consequences

- Landing-page changes are reviewed locally (`npm run build && npx vite preview`) or after merge
  on Pages, not on a preview URL.
- `vercel.json` stays, with deployments off, until the Vercel project and its GitHub app access
  are removed; deleting it while the integration is connected would let Vercel deploy `main` to
  production again.
- Bringing previews back, on any provider, needs a new record.
