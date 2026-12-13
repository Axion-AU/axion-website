# `@axion-au/editorial-gate`

Reusable, zero-dependency editorial quality gate for Axion Ventures, studio ventures, and bespoke Australian small-business websites.

## Capabilities

1. **Deterministic Source & Built-Site Linting (`check-source`, `check-built`)**
   - Australian English spelling enforcement (with code/CSS/URL/schema exclusions).
   - Prohibited language detection: internal operating-rule leaks, defensive disclaimers, awkward personal disclosures, pipeline/repo leakage, formulaic AI tells (em dashes, cliché contrasts, stock filler), prospect/client conflation, and unmeasured loss claims.
   - Unexplained jargon and acronym guard per site profile.
   - Built-HTML FAQ-vs-body duplication, tautological FAQ, cross-FAQ duplication, and `llms.txt` duplication checks.
   - Canonical commercial/pricing/GST consistency validation.
   - Structured data & technical SEO integrity: JSON-LD parsing, duplicate `@id` and duplicate `BreadcrumbList` detection, relative URL checks, double-pipe titles, meta description bounds, unrendered Markdown/route syntax, single `<h1>`, broken internal links, missing `alt`, and E.164 `tel:` checks.
2. **Cross-Model Rubric Review (`review`, `verify-attestation`)**
   - Enforces `authorModelFamily !== reviewerModelFamily` using existing local CLI models (`codex` or `agy`) with structured JSON-Schema scoring across 7 rubric dimensions.
   - Writes `.editorial-review-attestation.json` keyed by route + deterministic SHA-256 content hash so CI verifies every built page passed independent review without extra runtime API costs.
3. **Regression Testing (`regression`)**
   - Runs real bad-copy fixtures and clean gold samples against all profiles (`universal`, `axion-studio`, `venture`, `small-business`).

## Adoption in Another Site (Venture or Small Business)

1. Copy or link `packages/editorial-gate` into the repository.
2. Add an `editorial-gate.config.mjs` selecting `profile: 'venture'` or `profile: 'small-business'` (and optional `commercialRegistry`, `allowlist`, `jargonRules`).
3. Wire into `package.json`:
   ```json
   {
     "scripts": {
       "qa:editorial": "axion-editorial-gate check-source --config editorial-gate.config.mjs",
       "qa:built": "axion-editorial-gate check-built --config editorial-gate.config.mjs",
       "qa:review": "axion-editorial-gate review --config editorial-gate.config.mjs",
       "qa:review:verify": "axion-editorial-gate verify-attestation --config editorial-gate.config.mjs"
     }
   }
   ```
4. Add `qa:editorial`, `qa:built`, and `qa:review:verify` to CI and `npm run build`.
