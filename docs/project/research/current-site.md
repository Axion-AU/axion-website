# Current site audit

Audited at `ad9a21a` (main). Mid-audit the tree moved to `rebuild/astro` and the files were deleted; citations are from `HEAD`, read pre-swap. Next.js 15.3.3, React 18, OpenNext on Cloudflare, no content model.

## 1. Route inventory

| Route | Content |
|---|---|
| `/` | Hero, 4 venture cards (TIE, Zetto, Nexus, PoliCRM), SPARC + studio blocks. Hardcoded arrays, L3-60. |
| `/about` | Three pillars, founder note. |
| `/approach`, `/culture`, `/team` | 301 → `/about` (`next.config.ts` L7-9). Dead code: hiring model, lessons, founder card. |
| `/collaborate` | 301 → `/contact` (L10). Dead code: partner pitch, second form. |
| `/contact` | Email/location, three `href="#"` socials, form. |
| `/ventures` | 5 entries: Zetto, Nexus, SPARC, MunchRun, Merry Berry. **No TIE, no PoliCRM.** |
| `/ventures/tie` | 7 engineering claims, live + methodology links. |
| `/ventures/zetto` | 4 differentiators. |
| `/ventures/nexus` | "Constitution", four engines, budget split, progression table. |
| `/ventures/sparc` | Methodology + 4 "results". PoliCRM has no page. |
| `/ventures/munchrun` | Post-mortem, stakeholder table. |
| `/ventures/merry-berry-acai` | Uni-project case study. |
| `/ventures/magnetlab` | **Orphan**: absent from index (L3-54), nav and sitemap. |
| `/api/contact`, `/api/collaborate` | Two edge POST routes. |
| `/sitemap.xml`, `/robots.txt` | Static, hand-maintained. |
| `/search` | 404; advertised in `layout.tsx` L59-62. |

## 2. Portfolio audit

Links checked 18 Nov 2026: `transportscore` and its methodology 200; `zetto.app` 200 but now a Spanish physiotherapy clinic; `github.com/axion-au` 200 (org, 8 repos); `github.com/axionventures` 404; `pokerbo` 404; `x.com/axionventuresau` 404.

| Venture | Claims | Links | Class |
|---|---|---|---|
| **TIE** | Full PTV GTFS, Rust pipeline, dasymetric weighting, orbital accessibility, client-side geocoding, published methodology; "licensed to Fusion Party Australia" (L122) | live, methodology, GitHub org | **FEATURED** |
| **Zetto** | Voice-first, "millisecond response latency" (L17), CWRF overload, "No Paywall. Ever." then "Paid plans unlock higher limits" (L33-35) | `zetto.app` now an unrelated clinic; no repo | **ARCHIVE** |
| **Nexus** | "cryptographically protected sanctuary", "impossible for one partner to view" (L109), duress signals — for a proof of concept | none | **REMOVE** |
| **PoliCRM** | 48-hour build, Selenium against "live state electoral rolls", "911 members", three auth bugs at 1am (sparc L16) | none; card links to SPARC | **ARCHIVE** |
| **SPARC** | Multi-agent TDD; "Model Agnostic… Gemini, OpenAI, Anthropic" (L115); "not a product" (L152) | pokerbo 404 | **ARCHIVE** |
| **MagnetLab** | Failed startup, co-founder split, birthed SPARC | none | **REMOVE** |
| **MunchRun** | Zero commission, 2-3% markup, earnings guarantee; economics "unworkable" | none | **ARCHIVE** |
| **Merry Berry** | "A uni project. Everyone was busy. Nobody was getting paid." (L50) | none | **REMOVE** |

TIE has the only working public artefact and auditable method, so it passes evidence and sophistication; licensing is unverified. Zetto is recent but unshipped and its only link points at another business, so it belongs in an archive without the link. Nexus promises security for software that does not publicly exist and has no screenshot or repo. PoliCRM is the best evidence of client-shaped delivery and should be kept once a screenshot or repo exists; its electoral-roll scraping claim also carries legal/ToS risk. SPARC is internal tooling with a dead proof link. MagnetLab and Merry Berry are unlinked or self-deprecating stories that undercut the studio proposition.

## 3. Content and copy problems

- **Three org models.** "AI-native venture studio and open-source project incubator" (home L89-92); "solo-founder venture studio" (about L12); "collaborative venture studio… decentralized, rolling bench" (home L278-281); "pre-startup, pre-funding solo venture" (collaborate L30).
- **Index contradicts itself.** "No 'coming soon' teases — when the next one ships, it gets added here" (ventures L89-90), yet TIE is absent.
- **Present tense for paused work.** "Nexus is rebuilding how couples manage money" (about L16) vs "on hold pending funding" (nexus L246); home says "deployment configuration" (L36), index "pending funding" (L20).
- **Misrouted CTA.** PoliCRM "Shipped" card links to the SPARC page (home L52-54).
- **Two SPARC definitions.** "Multi-agent architecture" (sparc L63) vs "lightweight agent skill execution framework… refactor from a 3,000+ line prompt orchestration library" (home L248-251).
- **Voice whiplash** on `/contact`: "Where to find me" (L22) vs "Send us a message" (L97) and "I'll get back to you" (L99).
- **Unsupported specifics.** "Acoustic telemetry provides millisecond response latency" (zetto L17); "cryptographically protected sanctuary" (nexus L109); "911 members" and live electoral-roll checks (home L50); "licensed to Fusion Party Australia" (tie L122).
- **Casual register** undercuts the claim: "Classic." (merry-berry L51).
- **Nothing sells client delivery.** The only mention is hidden MagnetLab history (L66, "build software products for clients"); `/approach` L44 describes employees, contradicting "solo".

## 4. Technical inventory

**Imported:** `next`, `react`, `react-dom`, `lucide-react`, `react-hook-form`, `@hookform/resolvers`, `zod`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate`; Radix accordion, avatar, dialog, label, slot, toast. Genkit is imported only by the unused `src/ai/genkit.ts`.

**Unused:** `firebase`, `recharts`, `date-fns`, `embla-carousel-react`, `react-day-picker`, `dotenv`, `patch-package`, `@genkit-ai/next`, `genkit-cli`, 15 Radix packages, 21 unused `components/ui/*` files, and eight `public/images` files. `@react-email/components` is imported by both templates but absent from `package.json`, and nothing imports `src/emails` — both are unreachable.

**Duplicated enquiry flow:** parallel pages (109/95 lines), forms (123/153, ~90% identical), routes (66/68, differ by field name), templates (93/103). Neither route validates server-side (zod is client-only), rate-limits, or filters bots; both send from `onboarding@resend.dev` (contact L8), which Resend restricts to the account owner, so production delivery is fragile. `next.config.ts` L13-18 disables TypeScript and ESLint at build, so type errors ship.

**Design tokens:** `globals.css` L5-46 and `tailwind.config.ts` L16-78, both bypassed by hardcoded hex (`home` L77-218, `header` L26-101, `footer` L19-101) and three duplicated inline style objects (`home` L62-64, `about` L1-3, `ventures` L63-65). Fonts load via a render-blocking Google `<link>` (layout L80-89), not `next/font`.

**Accessibility:** no skip link; mobile trigger lacks `aria-expanded` (header L63-70); logo `aria-label` without `role="img"` (logo L13); socials are `href="#"` (contact L70-88, team L43-48); no `prefers-reduced-motion` (globals L70-78); `#A8A29E` footer meta is ~2.3:1 (footer L100); inputs lack `type="email"`/`autocomplete`. `prose prose-invert` appears on seven venture pages but `@tailwindcss/typography` is not installed, so it does nothing.

**SEO:** one metadata object for every page (layout L9-32) — live HTML shows the same title, description and `canonical https://axionventures.com.au` on `/about`, `/ventures`, `/ventures/zetto` and `/contact`. `/og-cover.jpg` (L23) and the PNG favicons (L90-92) 404. JSON-LD advertises `/search` (404), `github.com/axionventures` (404) and `/approach` in breadcrumbs. Handles disagree: `axion-au` (home L15, footer L13) vs `axionventures` (layout L51). Sitemap: three redirects, one venture page, `lastmod 2023-10-27` throughout. No `not-found.tsx`, `error.tsx`, `sitemap.ts` or `robots.ts`; `_headers` has no CSP/HSTS. `README.md` still says Firebase Studio; `apphosting.yaml` and `wrangler.jsonc` coexist.

## 5. Brand guidelines conflicts

`docs/AXION_BRAND_GUIDELINES.md` encodes the old positioning:

- L21: "A solo-founder venture studio powered by SPARC. One person building data-driven products" — overridden; the brief adds a team doing client work.
- L27: "A consultancy (it doesn't do client work)" — reversed.
- L28: "A large team pretending to be lean (it's one person…)" — reversed.
- L32-38: audiences are investors, founders and Ethan's network, not clients.
- L79/L84: "Signal Blue `#2563EB`… Blue is the only non-neutral color… No gradients, no secondary accents" — replaced by paper/ink/oxide (D3).
- L101-103: "DM Sans… Light weight (300)" body — replaced by Instrument Sans.
- L128: "No all-caps except in DM Mono labels" — conflicts with uppercase sans eyebrows.
- L177-181: "Axion does not use photography or illustration on its site"; "Never portraits"; "No AI-generated imagery. Ever." — needs explicit amendment if the rebuild shows work or people.
- L207: "First person for the founder. 'I'm Ethan.'" — too narrow for a studio selling delivery; keep for the founder note only.
- L124 ("Headlines are always Instrument Serif") is compatible; retain.

## 6. Redirect map proposal

Assumes `/ventures`, `/about`, `/contact` persist and `/work` plus an archive are added.

| From | To (301) | Note |
|---|---|---|
| `/approach`, `/culture`, `/team`, `/collaborate` | `/about#approach`, `/about#principles`, `/about#team`, `/contact` | Already 301s (`next.config.ts` L7-10); retarget anchors. |
| `/ventures/tie` | keep, else `/ventures#archive` | Keep while it is the only live artefact. |
| `/ventures/nexus` | keep | Retain per D7. |
| `/ventures/sparc` | `/about#method` | Methodology, not a venture. |
| `/ventures/magnetlab` | `/about#history` | Orphan page. |
| `/ventures/munchrun`, `/ventures/merry-berry-acai` | `/ventures#archive` | Archived; 410 if no archive ships. |
| `/ventures/zetto` | `/ventures#archive` | If no longer presented as active. |
| `/api/collaborate` | `/api/enquiry` (308) | Method-preserving, or 410. |
| `/search`, `/*/` | `/`; no-slash canonical | Drop `SearchAction`; pick one slash policy. |
