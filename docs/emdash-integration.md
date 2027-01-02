# EmDash integration — architecture, workflow, evidence

Status: **production live 2026-12-15** (staging + production both running EmDash; see Promotion record)
Branch: `feature/emdash-integration` (from `origin/main` 78fb1b0)
Staging: https://axion-ventures-staging.finneh.workers.dev (Worker `axion-ventures-staging`, D1 `axion-emdash-staging`, R2 `axion-emdash-staging-media`, KV `axion-emdash-staging-session`)
Production (not promoted): Worker `axion-ventures`, version `cbdc66fa…` (see Incident)

EmDash version: **1.8.0 stable** (published 2026-12-14, MIT, Cloudflare/emdash-cms).
Sources: docs.emdashcms.com, github.com/emdash-cms/emdash releases, npm registry (checked 2026-12-15).

## T-136 follow-up: static-first homepage and independent verification

This change makes the homepage a prerendered static asset. The existing hero,
offers, navigation, portfolios and FAQ remain in the initial HTML. The three
latest published cards are fetched through a small Astro server island; static
links to writing and research remain even if the CMS or JavaScript fails.
The island is a transitional freshness mechanism, not a claim that the editorial
surface is fully static. Route it through `/_server-islands/*`, not the root URL.

The public writing summary query now selects listing fields only, with no silent
100-entry default. Bounded consumers request an explicit limit. Authenticated
queries traverse EmDash cursor pages. Missing dynamic slugs return the already-built
404 asset with status 404 and no negative caching. PR preview bindings target
existing staging D1/R2/KV, never production. They still share staging; don't use
a PR preview as an independent editorial environment.

Use a dedicated EmDash Subscriber PAT with `content:read` and no draft access:

```sh
EMDASH_INVENTORY_PAT=... node scripts/emdash-verify.mjs https://axionventures.com.au --require-inventory
```

Alternatively pass `--inventory /path/to/independently-exported-paths.json`
with a JSON array containing all canonical published writing and policy paths.
The manifest must come from the CMS, not a sitemap or writing index. Without
either source the verification remains a partial URL/markup check; it cannot
prove discovery completeness. A fresh sitemap that cannot read policies
returns 503 rather than silently dropping published policy URLs.

Release acceptance: run the complete repo build and tests on the exact PR head,
verify explicitly that the generated asset config serves `/` without a Worker
invocation (including cold locations), that the island preserves recent cards,
that the no-JS and failed-island homepage still serves all commercial content,
and that article/policy previews still work. Verify preview deployments use
staging resource identifiers and cannot mutate production. Verify a missing
writing/policy slug costs one lookup and serves the static 404; publish that slug
and check it becomes visible. Compare the complete inventory with sitemap and
robots, test the publish/unpublish/restore/scheduled lifecycle, and profile the
island and remaining public routes.

### AX-15: read-only MCP fast path

The editorial hypervisor polls `/_emdash/api/mcp` with `initialize`,
`notifications/initialized` and read-only `content_list` calls. Each of those
otherwise booted the EmDash runtime and registered all 78 MCP tools (with Zod
schemas) per request, which alone measured about 3 ms of CPU in a local
benchmark, before any authentication or D1 work.

`src/lib/emdash-mcp-fast-path.ts` (wired from the existing
`src/lib/emdash-middleware-gate.ts` alias for `emdash/middleware`) answers only
those three calls directly from D1, with the same PAT hash lookup, role and
scope checks, cursor semantics, `writing` item shape, byline hydration and
response headers as EmDash 1.8.0. It uses 4 D1 statements for a published
`content_list` page (auth, list, count, bylines) and does not construct an
`McpServer`. Anything else — writes, other tools, `tools/list`, markdown or
locale conversion, unsupported arguments, invalid/expired/disabled tokens,
staged revisions needing EmDash's timezone-normalised datetime handling, or
any D1 error — returns `null` and falls through to the unmodified EmDash
middleware and route.

Keep the fast-path response shape in sync with EmDash upgrades: the protocol
version, initialize result, CSP and item/cursor shape come from EmDash 1.8.0.
Verify against the real endpoint with a PAT after upgrading `emdash`.

### Next, materialise the public editorial pages at publication

The homepage split immediately isolates the key customer-facing document without
a new credential, service or publishing dependency. It does not materialise
writing, policies, RSS or sitemap, and their cache misses still need measurement.
For that next slice, use EmDash's supported published-content API under a
Subscriber-only credential to create one complete revision-consistent snapshot;
compile all public HTML and XML from it in the existing Astro build. Keep preview
rendering under a distinct path (EmDash supports `EMDASH_PREVIEW_PATH_PATTERN`);
do not redirect signed previews to static public assets. Wire the existing
editorial publish pipeline and EmDash lifecycle events to coalesce rebuilds,
including scheduled publishes, unpublish/delete/restore and edits. Preserve the
last successful deployment on any incomplete snapshot/build/release failure;
measure publication-to-public freshness and free build quota before promotion.
Only then remove the temporary direct-D1 query path and remaining public Worker
routing. This is a separate staging-tested release, not a fallback to paid Workers.

## Decision summary

Adopt EmDash as the editorial CMS for **writing** only, in staging first, at $0:

- Site output flips `static → server` (EmDash requirement — admin/API/live
  content are runtime-served). All 49 existing pages keep rendering
  identically via `export const prerender = true`; only `/writing`,
  `/writing/[slug]`, `/rss.xml`, `/sitemap.xml` and `/404` render per-request.
  API endpoints were already `prerender = false` SSR, so the Worker already
  ran server code in production.
- File-based Astro collections (`src/content/work` MDX case studies) coexist
  unchanged. Research pages + datasets stay in git (requirement: repo owns
  research artefacts). Policies and marketing pages stay code (see Scope).
- Publishing is runtime: publish in EmDash → page live immediately, no build
  or deploy (proven locally, see Evidence). This is the point of the change.
- Merged sitemap: EmDash serves its own `/sitemap.xml` index covering only
  EmDash collections, which would drop all static pages from search engines.
  `src/pages/sitemap.xml.ts` owns `/sitemap.xml` instead (page route wins
  over the injected route — verified) and merges the build-time prerendered
  URL set (`src/lib/generated-static-urls.json`, written by an Astro build
  hook) with live writing posts + lastmod. `/sitemap-index.xml` (Astro) and
  the hand-written `/robots.txt` remain static assets and win in production
  (verified on staging; dev-mode shadowing differs — production truth counts).

## Content model (collection `writing`)

Fields (snake_case — EmDash slugs must be lowercase; the seed validator
enforces this): `title` (string, req), `description` (text, req),
`category` (string, req), `date` (datetime, req), `reading_minutes`
(integer), `target_query` (string, editorial intent, not rendered),
`og_image` (string, optional), `faq_heading`, `faq_heading_id`, `faq_intro`
(texts, optional), `faq_items` (repeater: question/answer), `body`
(Portable Text, req). Byline seeded: Ethan Cornwill.

Block conversion from `src/data/writing/types.ts`:
`p→normal`, `h2→h2`, `ul→bullet list items`, `quote→blockquote`,
`code→axionCode{text}`, `table→axionTable{headers,rows}`,
`compare→axionCompare{…}` (custom Portable Text types rendered by
`src/components/writing/*` with the exact pre-migration markup/classes).

Migration tooling: `scripts/emdash-generate-seed.mjs` (`npm run emdash:seed`)
regenerates `seed/seed.json` deterministically from `src/data/writing/posts/*`.
Verified lossless before any deletion: 248 source texts (blocks, FAQ, meta)
all present in seed output, 0 missing; `emdash seed --validate` passes
(after fixing two real schema errors it caught: camelCase slugs, byline ref
must be the byline **id**). Seed *schema* auto-applies to an empty DB on
first request; seed *content* is applied only when an administrator chooses
sample content in the setup wizard (❗ remaining founder step on staging).

Scope (Hero/Hub/Help): Hero = offer/product pages — code, unchanged (design
and conversion paths are engineering artefacts, not editorial copy). Hub =
`/writing` + `/research` indexes — writing list is now EmDash-driven;
research index stays code because studies are bespoke data pages.
Help = policies/tools — code, unchanged (stable, legally sensitive, no
editorial velocity benefit). Work case studies (MDX) are the natural
phase-2 candidate once writing proves out; converting them now would add
Portable Text risk for embedded-component MDX with no editorial gain.

## Editorial workflow (Stallard via MCP)

EmDash exposes a native MCP server at `/_emdash/api/mcp` (78 tools:
content CRUD/publish/schedule/revisions/trash, media, schema, taxonomies,
site transfer). Auth is Bearer PAT only (session cookies do not work);
scopes are checked separately from role. Least-privilege Stallard identity:

- User: **Author** (30) — can publish own content, cannot touch schema,
  settings, users or transfers.
- PAT scopes: `content:read`, `content:write`, `media:read`, `media:write`.
  Explicitly **no** `schema:*`, `settings:*`, `transfer:*`, `admin`.
  (Note: `content:write` also grants taxonomies/menus manage per EmDash
  docs — accepted, recorded.)
- Writes are optimistic-concurrency checked (`_rev` required; stale token →
  CONFLICT, proven locally). Updating published content stages a draft;
  publish is a separate explicit call.

Publish path (no step may be skipped):

1. Create draft via MCP `content_create` (status=draft) or admin UI.
2. `EMDASH_PAT=… npm run emdash:check` — deterministic editorial gate over
   MCP-read content (same rules as build-time `qa:editorial`). Must pass.
3. Independent non-author review under the content-production gate
   (humanizer/copywriting/copy-editing skills + repo editorial context;
   reviewer is not the author). CMS does not bypass this.
4. Preview via per-entry signed `_preview` URL (or publish then verify).
5. `content_publish` with current `_rev`.
6. `npm run emdash:verify <baseUrl>` — merged sitemap fetch, every URL 200,
   writing canonicals + JSON-LD parse. Evidence goes in the ops log.
7. Distribution (existing infra, no new build): RSS updates automatically
   from the same live query. Newsletter = Resend broadcast referencing the
   article (existing double-opt-in list; interests: research/assurance/
   products). Social = manual/agent post linking the article. Neither is
   automated by EmDash; nothing duplicated.

OpenClaw MCP wiring (after Ethan's staging wizard creates the PAT):
add server `emdash-staging` → `https://axion-ventures-staging.finneh.workers.dev/_emdash/api/mcp`,
transport http, header `Authorization: Bearer ${EMDASH_STAGING_PAT}` with the
PAT stored at `~/.config/emdash/staging.pat` (0600, outside git). Same shape
for production at promotion (`emdash-production`).

## Costs (all $0, verified against free tiers 2026-12-15)

| Resource | Free allowance | Expected use |
|---|---|---|
| Workers | 100k req/day, 10 ms CPU/invocation | Trivial traffic; SSR only on writing/rss/sitemap |
| D1 | 5M reads/day, 100k writes/day, 5 GB | Ample |
| R2 | 10 GB-month, 1M Class A, 10M Class B | Ample |
| KV (SESSION) | 100k reads/day, 1k writes/day | Sign-ins only |
| Images transforms | 5,000 unique/mo | `cloudflare-binding` service; watch if media grows |

Paid gates to avoid (the $0 constraint bites here, documented honestly):
site-package import/export requires Workers Paid ($5/mo floor — media
hashing exceeds 10 ms CPU), and sandboxed/marketplace plugins require Paid
(Worker Loader). We use neither. Backup therefore uses D1 export + R2 sync
(below), not site packages. Routine SSR/admin CPU under the 10 ms cap is
**not benchmarked by EmDash** — unverified; staging observability
(`wrangler tail`, `exceededCpu`) is the check before promotion.

## Backup, restore, rollback

Recovery point = three things together (EmDash docs: JSON backups alone
cannot be restored):

1. **D1 export** — `wrangler d1 export axion-emdash[-staging] --remote`
   (exclude `_emdash_fts_*` tables; plain export fails once FTS5 exists).
   D1 Time Travel also retains 7 days on Free.
2. **R2 media sync** — bucket contents are the originals (served via
   `/_emdash/api/media/file/`; do not expose `backups/` prefix publicly).
3. **`EMDASH_ENCRYPTION_KEY`** — staging key backed up at
   `~/.config/emdash/staging-encryption-key` (0600, outside git).
   Loss = encrypted plugin settings unreadable. Generate one per environment.

Restore: redeploy prior Worker version, restore D1 from export/Time Travel,
sync R2, set the same encryption key, stop writes during the window. Core
DB migrations are **forward-only** — rollback after a migration means
restore-the-recovery-point, not a down-migration.
Code rollback (no migration involved): `wrangler rollback <version-id>`
(proven in the Incident below). Content rollback: EmDash revision restore
(replaces draft; re-publish to go live) or trash/restore + unpublish.

## Acceptance evidence (2026-12-15)

| Requirement | Evidence | Result |
|---|---|---|
| Current stable EmDash + docs compat | 1.8.0 (2026-12-14), MIT; docs prescribe `output:"server"`, D1+R2, live collections | ✔ assessed |
| Existing arch preserved, no rewrite | Astro 7.4 kept; 49 pages prerender-identical; adapter stays v14; `astro check` 0 errors; full `npm run qa` exit 0 (editorial 118 files, built gate 69 HTML/6077 links, tests 179/179) | ✔ |
| Design/components unchanged | Local CF-dev vs production HTML: article visible text **identical** (4,632 and 7,861 chars), element/class counts identical (h2/p/ul/pre), compare images 12/12 | ✔ |
| URLs, canonical, JSON-LD | Title/canonical/description identical; JSON-LD **byte-identical** (5 blocks incl. Article + FAQPage) both sampled posts | ✔ |
| Sitemap | Merged endpoint: 61 URLs local (54 static + `/writing` + 6 posts with lastmod); staging 55 pre-wizard; `/sitemap-index.xml` asset still 200 | ✔ |
| RSS | 15 items (6 writing + 9 research) after restoring research entries the first rewrite dropped — caught by prod parity check, fixed | ✔ |
| Robots / AI crawlers | Prod staging serves hand-written `/robots.txt` asset verbatim; pages SSR with full HTML (no JS-only content) | ✔ |
| AI Search | `/api/search` untouched (proxies `search.axionventures.com.au`); it indexes by crawling site URLs — merged sitemap is the crawl feed. Freshness follows crawler, not publish instant | ✔ (unchanged mechanism) |
| Internal linking | Built gate passes with SSR routes declared dynamic; live verify script checks every sitemap URL on the target origin (61/61 local, 55/55 staging) | ✔ |
| Publish without deploy | MCP locally: create draft → publish → live page 200 immediately; unpublish/trash clean; stale `_rev` → CONFLICT | ✔ |
| MCP least privilege | Local test user Author(30) + scopes content/media read+write only: 78 tools listed, 401 without token, workflow completed; test user/token deleted after | ✔ |
| Editorial gate not bypassed | `emdash:check` over MCP passes on all 6 migrated entries; independent review step remains mandatory in workflow | ✔ |
| Staging before prod | Staging Worker/D1/R2/KV separate resources; schema auto-applied (83 tables, `ec_writing` 0 rows pre-wizard); prod verified untouched after incident rollback | ✔ |

Not yet verified (explicit):

- **Admin-editor (Tiptap) round trip of custom blocks**
  (`axionCode/Table/Compare`) through the browser editor — still needs a
  30-second browser check (open the compare post, type+delete a character,
  save). The MCP/API update round trip IS verified: identical-data
  `content_update` on staging returned a deep-equal body (compare ×4,
  table ×1 intact, FAQ equal). If the Tiptap save renames/drops unknown
  types, fallback: keep that one post file-based or store compare as a
  `blocks` field (see PR discussion).
- **Workers Free CPU headroom** under real SSR/admin load (see Costs).
  Staging served 18/18 smoke requests 200; `wrangler tail` is outside the
  axion-cf OAuth token's scopes (auth 10000), so CPU-ms remains unmeasured.
- **llms.txt** is a static asset listing posts by hand; new EmDash posts do
  not auto-appear. Pre-existing pattern (it already required manual edits);
  acceptable for now, revisit if post cadence rises.

## Incident — accidental production deploy (2026-12-15, contained)

First staging deploy used `wrangler deploy --env staging` with an
`env.staging` block. Wrangler deployed the **top-level production config**
instead (`axion-ventures`, prod-named D1/R2 auto-provisioned empty, SESSION
KV auto-created, cron attached) — version `565dc543…`, live on the
production custom domain for ~10 minutes (homepage/assets fine; `/writing`
SSR errored against the empty DB). Detected by post-deploy checks, rolled
back with `wrangler rollback cbdc66fa…` (pre-deploy version); production
re-verified 200 on `/`, `/writing`, a post, `/rss.xml`, `/sitemap-index.xml`.
Root-cause fixes shipped in this branch: `env` block removed from
`wrangler.jsonc`; staging deploys only via `scripts/deploy-staging.mjs`
(patches the generated config to staging resources, explicit `-c`).
Lesson encoded: with @astrojs/cloudflare v14, plain `wrangler deploy` uses
the generated `dist/server/wrangler.json` derived from the root config at
build time — the root config *is* production. Treat any deploy from this
repo root as production until the staging script says otherwise.
Also note: hand-written `main: ./src/worker.ts` configs cannot be deployed
directly on adapter v14 (virtual-module bundling fails loudly) — hence the
generated-config staging script. `src/worker.ts` + `main` stay so
`emdash doctor` verifies scheduler wiring (✔ passes: cron + handler found).

**Workers Builds uses pnpm, not npm** (PR #191 first build failed:
`ERR_PNPM_OUTDATED_LOCKFILE`). Cloudflare's git build installs with pnpm
frozen-lockfile regardless of package.json scripts, while GitHub CI uses
`npm ci`. Both lockfiles must therefore stay in sync on this branch until
the separate pnpm-standardisation branch merges. `pnpm-lock.yaml` was
regenerated with pnpm 12.16.1 and frozen install verified in a clean copy.
Workers Builds preview trigger for feature branches runs `npm run build`
+ `npx wrangler preview` (never deploys production from a PR branch); the
production trigger on `main` is the promotion deploy path — re-verify its
build log (`cf builds logs get <uuid>`) at promotion time. Preview needs
the root config's `previews` section: the adapter injects a bare SESSION
binding (no namespace_id) into preview config unless previews declare one
(error 10021, builds b7e03e23/1268adbc; mechanism read in the installed
adapter source). Root config therefore pins prod D1/SESSION IDs both
top-level and under `previews`; local `wrangler preview` then succeeds
(preview URL on workers.dev; previews previously shared prod-named bindings; the T-136 follow-up points
them at staging instead. Do not use a preview URL's EmDash admin for editing — staging is the editor).

## Founder step (staging wizard) — completed 2026-12-15

Ethan completed the wizard (passkey + seed content choice) and issued the
Stallard PAT (`~/.config/emdash/staging.pat`, chmod 0600 enforced by
Stallard on receipt; he created it 0644 — tightened immediately). Verified
afterwards: MCP `tools/list` 200/78 tools; `content_list` shows all 6
writing posts published, 0 drafts; `npm run emdash:check` passes on
staging; `npm run emdash:verify` passes 61/61 URLs; staging compare-post
article text + JSON-LD identical to production. (One false alarm en route:
Cloudflare error 1010 bot-signature ban on Python-urllib's default UA —
not an auth failure; browser UA header resolves it. Node fetch unaffected.)

OpenClaw MCP wiring (done 2026-12-15): server `emdash-staging` in
`mcp.servers` → `https://axion-ventures-staging.finneh.workers.dev/_emdash/api/mcp`,
`transport: streamable-http`, header `Authorization: Bearer ${EMDASH_STAGING_PAT}`
with the PAT in `env.vars` (substitution; value sourced from the 0600 file,
never a literal in chat/transcript). Gateway restarted to apply. At
promotion, add the twin `emdash-production` entry the same way.

Promotion to production (separate, deliberate step after staging gate):
merge via Git Flow (feature→develop→release→main), provision prod
`EMDASH_SITE_URL=https://axionventures.com.au` build, set prod encryption
key secret, prod-resources IDs in `wrangler.jsonc`, first-admin passkey +
seed content choice in prod wizard, MCP PAT, then `emdash:verify` on the
custom domain and delete `src/data/writing/*` + generator script together
(tests referencing them updated in that same change).

## Case-study findings (genuine, for later publication)

- EmDash 1.8 is production-claimed but <9 months old (repo Apr 2026, weekly
  minors, 247 open issues); core is semver-stable, plugins are 0.x.
- Site-package portability — EmDash's headline exit story — is gated behind
  Workers Paid. Free-plan severity: backup story falls back to raw D1+R2,
  which is more operational work than the marketing implies.
- Static Astro sites cannot adopt EmDash incrementally: `output:"server"`
  is mandatory, and the sitemap/robots ownership conflicts are real
  integration work the docs do not cover (merged-sitemap pattern here).
- The deterministic editorial gate survives a CMS move only if it is
  re-pointed at API-read content; build-time source gates silently stop
  covering migrated content otherwise (118 files → fewer, correctly).
- Dry deploy lesson: generated-config tooling (adapter v14) makes the repo
  root config production by construction; environment blocks created a
  false sense of isolation. Structural separation (separate generated
  config + explicit script) beat configuration.


## Promotion record (2026-12-15)

Ethan authorised promotion at 14:51 AEDT ("If it works, promote it to
Production and start publishing content"), after staging verification.

- Merge chain: PR #191 `feature/emdash-integration` → develop
  (merge `5533ba9`, all checks green incl. Workers Builds preview);
  release branch cut at the check-green head commit `761011b` (the repo
  ruleset rejects release branches at commits without passing checks;
  tree identical to develop tip) → PR #192 → main (merge `62c3fcb`).
- Workers Builds production deployment: Worker version `3260af69…`.
- `EMDASH_ENCRYPTION_KEY` production secret set immediately after that
  deploy (secret edits are refused while the latest version is not the
  deployed one — the post-rollback state). Backed up 0600 at
  `~/.config/emdash/production-encryption-key`.
- Founder production wizard completed same day (passkey + seed content):
  all 6 migrated posts live on production; least-privilege Author PAT
  issued (`~/.config/emdash/production.pat`, 0600), OpenClaw server
  `emdash-production` registered the same way as staging.
- First article published through the new workflow the same day:
  "Migrating six Astro articles to EmDash"
  (/writing/migrating-six-astro-articles-to-emdash). It went through two
  independent review rounds (round 1: internal-name and claim-evidence
  fixes; round 2: publishable with five wording fixes, applied), the
  deterministic MCP editorial gate on staging and production, rehearsal
  publish on staging, then production publish. Post-publish:
  `emdash:check` passes on 7 entries; `emdash:verify` passes 62/62 URLs;
  RSS and sitemap include the new article with no redeploy.
- Still unverified at promotion: Tiptap browser-editor save path for
  custom blocks (MCP/API round trip verified deep-equal), and Workers
  Free CPU-ms under load (tail logs inaccessible to the axion-cf token).
  Both are recorded here and in the article itself.
- Open follow-up in the promotion change set: `src/data/writing/*` and
  the seed generator were left in git at promotion (rollback parity, and
  tests still reference them). Deleting them is a separate, deliberate
  cleanup once EmDash publishing has operated for a while — until then
  the TS files are a frozen snapshot, not a second source of truth, and
  must not be edited (edits there no longer reach the site).

## 3H publishing + discovery (2026-12-15)

### Internal metadata model

Three separate things live on each article; only the first is public.

| Field | Public? | Meaning |
|---|---|---|
| `category` (Research / Guides / Engineering) | **Yes** — the only taxonomy rendered on the site | Public editorial category |
| `internal_3h` (Hero / Hub / Help) | No | Internal production tier: Hero = evidence-led research, Hub = practical guides, Help = fixes and build notes. Informs planning, distribution and measurement only; **never appears in rendered output, URLs or labels** (founder correction, 2026-12-15) |
| `commercial_objective` | No | Internal CTA selector: `slopcheck-scan`, `second-opinion`, `assure`, `prototype-rescue`, `on-call`, or `none`. Decides which single commercial block (if any) an article carries |
| related posts | Yes | Template-selected (below); no manual wiring per article |

Daily publishing quota is 3 posts, one per internal tier. Evening
counting uses `internal_3h`, not the public category, so a Research
category post can still count as whichever tier it was produced for.

Publishing checklist (at draft creation, before review):

1. Set `category` (public), `internal_3h` and `commercial_objective`
   (internal). `commercial_objective: none` is a deliberate choice for
   credibility-only pieces; unset also renders no CTA.
2. Pass an explicit `slug`: short (≤ ~55 characters), keyword-led, no
   leading symbol/number titles (`%`, `7 ways`) that slugify badly.
   Never let the CMS derive it from the title; the slug is the public
   URL and is stable once published.
3. Editorial gate + independent review as usual, then publish.

Both internal fields were created in the production EmDash
collection on 2026-12-15 (`internal_3h` select Hero/Hub/Help;
`commercial_objective` select none/slopcheck-scan/second-opinion/
assure/prototype-rescue/on-call) and set on the first 3H posts that
day. Staging parity is pending: the staging Worker returned
Cloudflare 1102 (CPU limit) on schema creation, so staging does not
have the fields yet — do not retry blindly; resolve staging CPU or
accept prod-only until then. `src/lib/emdash-writing.ts` maps
`commercial_objective` to `post.commercialObjective` when present,
and the article template renders the matching block only for a known
non-`none` key. Until the field is set per article, article pages
render no commercial block. Prices in the blocks are the published
offers (second opinion A$490 ex GST, Prototype Rescue Sprint
A$2,490 ex GST), never invented in the template.

Discovery is template-driven, no per-article wiring:

- Homepage (`/`, SSR since this change) shows the three most recently
  published posts by date in a "Latest writing" section after Proof,
  cards labelled with the public category only. It renders only when
  at least one post exists and degrades to nothing if the CMS query
  fails.
- `/writing` groups posts by public category (Research, Guides,
  Engineering, then any others) with simple headings and counts,
  date-desc within each group; the ItemList JSON-LD still lists every
  post.
- Article pages show Related reading (latest same-category first, then
  most recent others, self excluded, capped at four) and, only when the
  internal objective calls for one, the matching commercial block.
  The old always-on generic commercial row is gone: it forced a pitch
  onto credibility-only pieces.

Side effects of the homepage SSR flip, handled in the same change: `/`
is added explicitly to the merged sitemap (`src/pages/sitemap.xml.ts`)
because it no longer appears in the prerendered URL set, and the
built-site editorial gate verifies the homepage from captured SSR HTML
(`scripts/capture-editorial-ssr.mjs` + `additionalHtml` in
`editorial-gate.config.mjs`), the same pattern as newsletter/confirm.
The Astro-generated `sitemap-index.xml` no longer lists `/` (it only
covers prerendered pages); `/sitemap.xml` remains the complete sitemap.
`OpenSourceActivity` and `ExperienceStrip` need no changes: both render
from bundled data/markup with no per-request fetch.

## Policies collection (branch feature/policy-adm-review, pending cutover)

The organisation-wide policy review of 2026-12-15 extended this integration
to public policies. The branch adds a native `policy` collection mapping (singular slug)
(`src/lib/emdash-policies.ts`), server-rendered `/policies` index and detail
routes preserving slugs, breadcrumbs, and FAQPage data, merged sitemap
entries with lastmod from entry update or review dates, an editorial gate
branch for policy fields, and a seed generator
(`scripts/emdash-generate-policies-seed.mjs`) that emits explicit-slug draft
entries with null governance values. Drafts stay out of public reads, the
index, and the sitemap because public queries return published entries only.
The internal `change_notes` field is never mapped into the public view
model. Governance fields (owner, version, effective date, last reviewed
date, next review date) are stored but not rendered publicly until the
founder approves their presentation. The decorative policy label on detail
pages was removed under the organisation eyebrow rule.

Sequencing is load-bearing. The production `policy` collection was created by the founder on
2026-12-15 and its fields were added during cutover on 2026-12-16 with no
version field, per founder decision. Migrated drafts must be created and
published before this branch promotes to production, or policy URLs would
return the 404 rewrite. The static source
in `src/data/policies.ts` stays frozen in git until production cutover
verifies, then it is removed in a deliberate cleanup change. The full
sequence, stop conditions, and rollback path live in the operations
repository governance pack dated 2026-12-15.

## Policies cutover record (2026-12-16)

Founder approvals received 2026-12-16: rewrite drafts approved, governance
dates set to the publication day, no version field, public pages render the
last updated date only, owner Ethan Cornwill. The production `policy`
collection (singular slug, created by the founder on 2026-12-15) was
fielded during cutover. All nine migrated entries were created as drafts
from the frozen static source, passed the editorial gate for the policy
collection, and were published with current wording unchanged. PR 208
merged to develop as 6c3a324. Release PR 209 promoted the check-green
feature head to main. Workers Builds deployed production. Live verification
passed on 67 merged sitemap URLs, including all nine policy URLs and the
index. The founder approved privacy and AI revisions were then published as
the next EmDash revisions and verified live. A headless Chrome run against
production confirmed zero analytics or tag manager requests on /adm-check
and negated wording reported as contradiction. Staging parity for the
policy collection remains outstanding and did not block production.
