# `@axion-au/editorial-gate`

Reusable deterministic editorial quality gate and cross-model rubric reviewer for Axion Ventures, studio ventures, and bespoke Australian small-business websites. Uses `parse5` for standards-compliant HTML DOM extraction with no other third-party runtime dependencies.

## Capabilities

1. **Deterministic Source & Built-Site Linting (`check-source`, `check-built`)**
   - Australian English spelling enforcement (with code, CSS, URL, and schema exclusions).
   - Prohibited language detection: internal operating-rule leaks, defensive disclaimers, awkward personal disclosures, pipeline/repo leakage, formulaic AI tells (em dashes, cliché contrasts, stock filler), prospect/client conflation, and unmeasured loss claims.
   - Unexplained jargon and acronym guard per site profile.
   - Built-HTML DOM extraction via `parse5` (excluding nested `hidden`, `aria-hidden="true"`, `display:none`/`visibility:hidden`, `input[type=hidden]`, and `template`/`script`/`style` nodes, while keeping desktop-visible responsive classes such as `hidden md:block`).
   - Built-HTML FAQ-vs-body verbatim duplication (`>= 12` words), tautological FAQ, cross-FAQ duplication, `FAQPage` JSON-LD parity, and `llms.txt` duplication checks.
   - Canonical commercial/pricing/GST consistency validation via `commercialRegistry` (checking both prose blocks and JSON-LD `Offer` nodes).
   - Structured data & technical SEO integrity: JSON-LD parsing, duplicate `@id` and duplicate `BreadcrumbList` detection, relative URL checks, double-pipe titles, meta description bounds, unrendered Markdown/route syntax, single `<h1>`, broken internal links, missing `alt`, and E.164 `tel:` checks.

2. **Cross-Model Rubric Review & Cryptographic Attestations (`review`, `verify-attestation`)**
   - Enforces `authorFamily !== reviewerFamily` across single or comma-separated `authorModel` values (refusing same-family self-review).
   - Sends the complete, untruncated extracted review payload (`getRouteReviewPayload`) to an isolated independent reviewer backend (`opencode`, `codex`, `agy`, or `cmd`) using `RUBRIC_VERSION = 2.0.0`.
   - Signs each route record with an Ed25519 private key (`EDITORIAL_ATTESTATION_PRIVATE_KEY_FILE`) and writes `.editorial-review-attestation.json` bound to:
     - `contentHash`: SHA-256 of the route's canonical extracted payload (title, meta description, headings, non-FAQ blocks, FAQs, shared chrome with dynamic copyright year normalised, accessibility labels, images, links, embedded `srcdoc` documents, and JSON-LD).
     - `reviewFingerprint`: SHA-256 of all gate source modules (`packages/editorial-gate/src/**/*.mjs`), rubric, extractor, and effective site config (`editorial-gate.config.mjs`). Any change to copy, extractor, rubric, or config invalidates affected attestations until re-reviewed and re-signed.
   - Supports `additionalHtml` in config for capturing server-rendered (SSR) routes after build so dynamic routes are reviewed and attested alongside static HTML.

3. **Regression Testing (`regression`)**
   - Runs regression fixtures from previously published defects and clean gold samples across `universal`, `axion-studio`, `venture`, and `small-business` profiles, plus extraction, FAQ parity, commercial registry, and attestation verification tests.

## Adoption in Another Repository

1. **Install or link `@axion-au/editorial-gate`**
   - Copy or workspace-link `packages/editorial-gate` into your repository (Node `>= 22`, installs `parse5`).
2. **Generate an Ed25519 attestation keypair**
   ```bash
   mkdir -p ~/.config/axion-editorial
   openssl genpkey -algorithm Ed25519 -out ~/.config/axion-editorial/site-ed25519.pem
   chmod 600 ~/.config/axion-editorial/site-ed25519.pem
   openssl pkey -in ~/.config/axion-editorial/site-ed25519.pem -pubout
   ```
   Commit the **public** key into `editorial-gate.config.mjs` (`attestationPublicKey`). Never commit the `.pem` private key.
3. **Create `editorial-gate.config.mjs`**
   ```js
   export default {
     profile: 'venture', // or 'small-business', 'universal', 'axion-studio'
     siteName: 'Example Venture',
     siteUrl: 'https://example.com.au',
     distDir: 'dist/client', // built HTML output directory
     attestationPath: '.editorial-review-attestation.json',
     authorModel: 'gemini-4-neon', // comma-separated if multiple models wrote copy
     reviewerBackend: 'opencode', // 'opencode' | 'codex' | 'agy' | 'cmd'
     reviewerModel: 'opencode-go/claude-haiku-5-5',
     attestationPublicKey: `-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----`,
     // Optional: commercialRegistry, allowlist, jargonRules, additionalHtml, requiredRedirects
   };
   ```
4. **Wire into `package.json` and CI**
   ```json
   {
     "scripts": {
       "qa:editorial": "axion-editorial-gate check-source --config editorial-gate.config.mjs",
       "qa:built": "axion-editorial-gate check-built --config editorial-gate.config.mjs",
       "qa:review": "axion-editorial-gate review --config editorial-gate.config.mjs",
       "qa:review:verify": "axion-editorial-gate verify-attestation --config editorial-gate.config.mjs",
       "build": "npm run qa:editorial && astro check && astro build && npm run qa:built && npm run qa:review:verify"
     }
   }
   ```
   Before pushing changes that alter public copy, metadata, or gate config, build and run:
   ```bash
   EDITORIAL_ATTESTATION_PRIVATE_KEY_FILE=~/.config/axion-editorial/site-ed25519.pem \
     npm run qa:review -- --changed --update-attestation
   ```
   Commit `.editorial-review-attestation.json`. CI runs `npm run build` / `npm run qa` (never needs the private key) and fails if any route is missing, tampered, expired by `reviewFingerprint`, or below rubric thresholds (`minScore >= 4`, `minAvg >= 4.2`, `blocking === 0`).
