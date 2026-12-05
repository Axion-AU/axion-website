# Deployment

There is one production deploy path for this repository.

## Canonical path: Cloudflare Pages

| Setting | Value |
| --- | --- |
| Cloudflare project | `axionventures` (Pages) |
| Production branch | `main` |
| Build command | `npx @cloudflare/next-on-pages` |
| Output directory | `.vercel/output/static` |
| Production host | `https://axionventures.com.au/` |

A push to `main` triggers the Pages production build. The Pages check on the commit is the
deployment signal. Do not treat the repository's `next build` output as the deployed artefact; the
Pages build runs `@cloudflare/next-on-pages` and emits `.vercel/output/static`.

### The edge-runtime requirement

`src/app/api/contact/route.tsx` and `src/app/api/collaborate/route.tsx` must keep:

```ts
export const runtime = 'edge';
```

`next-on-pages` requires the edge runtime for these routes. Removing the export was tried in PR #20
and it broke the live Pages production build from 2026-12-05T13:19Z until PR #22 restored it. Both
routes only use `fetch` and `NextResponse`, so the edge runtime is behaviourally correct.

If the Pages build fails on a route runtime, fix the route so it works with `next-on-pages`. Do not
remove the export to satisfy a Worker build.

## Retired path: Workers Builds `axion`

The repository previously carried an OpenNext/Workers deploy path (`wrangler.jsonc`,
`open-next.config.ts`, and `opennextjs-cloudflare` deploy scripts). That path built a Worker named
`axion`, which is not the production site and last deployed in October 2025. The config files and
scripts are removed so the path cannot be run again by habit.

The Cloudflare-side Worker integration is separate from this repository and must be disconnected in
the dashboard. Until that happens, every push still starts the `Workers Builds: axion` check and it
fails. The failure is expected and is not a signal about the live site.

To retire the integration, a person with Cloudflare access does one of:

1. Workers & Pages → `axion` → Settings → Builds → Disconnect, if the Worker may be kept; or
2. Workers & Pages → `axion` → Settings → Delete Worker, if it is confirmed unused.

The `axion` Worker has had no real deployment since 2025-10-12 and does not serve any Axion domain,
so deleting it is the preferred option. Do not reconnect it to this repository.

The residual `@opennextjs/cloudflare` and `wrangler` devDependencies do not define a deploy path. No
script or config in this repository invokes them.

### Confirming one path

A commit is deployed by Cloudflare Pages when the `Cloudflare Pages` check on that commit is green.
The `Workers Builds: axion` check must not be treated as a deploy signal for this site.

## Verification

After a deploy, confirm the Pages check on the production commit is green:

```bash
gh api repos/Axion-AU/axion-website/commits/main/check-runs \
  --jq '.check_runs[] | select(.name == "Cloudflare Pages") | {name, conclusion}'
```

Then fetch the live pages that the deploy changed:

```bash
for path in / /privacy /writing /contact /assess; do
  printf '%s  %s\n' "$(curl -sS -o /dev/null -w '%{http_code}' "https://axionventures.com.au$path")" "$path"
done
```

## `www`

`https://www.axionventures.com.au/` returns HTTP 525 because the hostname is proxied by Cloudflare
but does not reach a working origin. Decision: `www` is not a second site. It must be a permanent
redirect to the apex domain `https://axionventures.com.au/`.

To apply it, a person with Cloudflare access does one of:

1. Add `www.axionventures.com.au` as a custom domain on the `axionventures` Pages project, then add
   a Cloudflare Redirect Rule from `www.axionventures.com.au/*` to
   `https://axionventures.com.au/$1` with status 301; or
2. Add the Redirect Rule directly on the `axionventures.com.au` zone, which also returns 301 before
   the broken proxy origin is used.

Verify with:

```bash
curl -sSI https://www.axionventures.com.au/ | head -1
```

Expected result: `HTTP/2 301` to `https://axionventures.com.au/`.
