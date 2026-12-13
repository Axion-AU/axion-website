# Axion website rebuild — project record

Started 18 November 2026. This folder is the durable memory for the rebuild. Sources (repositories, transcripts, issues) are cited, not copied.

## Pages

| Page | What it holds |
|---|---|
| [decisions.md](decisions.md) | Decisions taken, current state and consequences |
| [search-for-agents-baseline.md](search-for-agents-baseline.md) | Cloudflare Search for Agents 24-query baseline, pricing/quota review, and limits |
| [research/current-site.md](research/current-site.md) | Audit of the Next.js site, portfolio classification and redirect map |
| [research/engage.md](research/engage.md) | Verified facts and case-study angles for Fusion Engage |
| [research/signal.md](research/signal.md) | Verified facts and case-study angles for Fusion Signal |
| [../../GLOSSARY.md](../../GLOSSARY.md) | Domain language |

## Dated log

- **2026-11-18** — Repository discovered: Next.js 15 on OpenNext/Cloudflare Workers, 21 routes, 42 shadcn files, no content model. Brand guidelines dated from the solo-founder positioning and now conflict with the brief. Engage and Signal repositories found locally at `/Users/ethan/Documents/Coding/Engage` and `/Users/ethan/Documents/Coding/Signal`; both are public on GitHub. Branch `rebuild/astro` created from `main`.
- **2026-11-18** — Decision: rebuild in place on `rebuild/astro`, replacing the Next.js application. History preserves the old site. Astro 7.4 plus Tailwind 4, selective React islands, Cloudflare adapter.
