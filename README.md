# Axion Ventures website

The Axion Ventures marketing site: Next.js 15 App Router, deployed to Cloudflare Pages.

## Development

```bash
npm install
npm run dev
```

## Deployment

There is one production deploy path: the Cloudflare Pages project `axionventures` on the `main`
branch. See [docs/deployment.md](docs/deployment.md) for the build command, the edge-runtime
requirement on the API routes, and how to verify a deploy.

The retired OpenNext/Workers path that produced the `Workers Builds: axion` check must not be
reconnected.
