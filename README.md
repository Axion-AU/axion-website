# Axion Ventures website

Astro 7 site for Axion Ventures, deployed to Cloudflare Workers (`axion-ventures`).

## Development

```bash
npm install
npm run dev
npm run check
npm run build
```

## Deployment and Git Flow

- `main` deploys automatically to the `axion-ventures` Cloudflare Worker via Workers Builds (`npm ci && npm run build`, `npx wrangler deploy`).
- Feature and release work follows Git Flow (`feature/*` -> `develop` -> `release/*` -> `main`).
