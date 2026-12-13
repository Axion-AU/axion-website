# Axion Editorial Standard

**Version:** `1.0.0`
**Applies to:** `Axion-AU/axion-website`, all Axion Ventures web properties, and bespoke Australian small-business websites built by Axion.

This document is the binding, version-controlled editorial standard enforced by `@axion-au/editorial-gate`. Every public-facing page, component, article, research report, FAQ, metadata field, structured data block, and `llms.txt` entry must comply.

---

## 1. Audience & Voice

1. **Write for prospective customers first.** State clearly what the product or service does, who it is for, what they receive, how long it takes, and what it costs. Do not bury commercial clarity under internal philosophy or defensive caveats.
2. **Natural, confident Australian English.**
   - Use Australian spelling consistently: `organisation`, `prioritise`, `stabilise`, `optimise`, `customise`, `behaviour`, `colour`, `centre`, `artefact`, `enrolment`, `judgement`, `enquiry`, `authorisation`, `cancelled`, `licence` (noun) / `licensed` (adjective or verb), and `program` (Australian standard across all contexts, including software and training programs).
   - Never use `A$79 AUD` (double currency) or unprefixed `$` for Australian dollar amounts in commercial copy; always write `A$` (e.g., `A$490 ex GST`, `A$79 incl. GST`).
3. **Organisation-first voice.** Speak as `we`, `us`, and `our` on behalf of the business. Name founders or team members only where individual biography, experience, or accountability is directly relevant. Never promise a named individual will handle an incoming enquiry unless guaranteed.

---

## 2. Strict Boundary Between Internal Operations & Public Copy

Public pages are for buyers and readers, not internal compliance logs or autonomous agent prompts. Never publish:

1. **Defensive meta-commentary about what a page does or does not contain:**
   - Forbidden shapes: *"This page publishes no price..."*, *"No price or general availability is published..."*, *"Treat the absence of enrolment or pricing information here as..."*, *"The contact route is an enquiry, not sign-up"*, *"The article above in brief:"*, *"The page states..."*, *"Status disclosure:"*, *"Concept only (not live)"*, *"Where a claim is ours alone, we say so"*, *"Existing customer obligations take priority"*.
   - State legitimate legal or scope boundaries once, clearly and neutrally (e.g., *"Nexus does not hold a banking licence, accept deposits, or offer financial products."* or *"Technical assessments identify engineering risks; they do not certify a system as safe for live operation."*).
2. **Internal engineering records, pipeline artefacts, or unverified retrospectives:**
   - Never cite internal script names (`verify.py`, `eval-benchmark.mjs`), commit hashes (`300873a`, `fec0bbb`), internal file paths (`docs/ENGINEERING_REPORT.md`, `benchmark/results/`), build tags (`v2.1`, `v3`), internal taxonomy (`Tier B finding counts`), deprecated CLI flags, or raw programming terms (`source arrays`, `gitignored cache`, `v0.1.0 unreleased`).
   - Never publish early internal QA failures or prospect cold-outreach experiments disguised as client work.
   - Never conflate uncommissioned demos or prospects with paying clients, and never invent unmeasured commercial losses (*"lost customers"*, *"dropped calls"*).
3. **Awkward personal disclosures or unverified relationships:**
   - Communicate genuine professional experience confidently (years of experience, prior leadership roles, enterprise collaborators and vetted specialists) without awkward family framing or personal-account disclaimers.
   - Never invent client logos, testimonials, endorsements, users, or revenue.

---

## 3. Plain-English Clarity & Jargon Discipline

1. Explain any internal offer name or domain acronym the first time it appears on a page:
   - Never drop unexplained shorthand (`On-call FDE`, `SLC`, `GTFS`, `LGA`, `RFT`, `APP`, `ADM`, `OAIC`, `CDP`, `POS`, `NLI`, `W1 to W3`, `ground rows`, `policy grinds`) without plain-English context or expansion on that page.
2. Render clean prose everywhere:
   - Never leak raw Markdown backticks (`` `@ts-ignore` ``) or raw parenthesised routes (`(/services)`) into plain HTML paragraphs.

---

## 4. Eliminating Formulaic AI Writing

Reject and rewrite sentences matching these structural AI patterns:

1. **Em dashes (`—`) as universal connectors** in prose: use full stops, commas, or colons. En dashes (`–`) are reserved for numeric or date ranges (`30–90 minutes`, `14–20 December 2026`).
2. **Two-part "Not X, but Y" reveals and slogan fragments:** *"Proof, not promises."*, *"Get the research, not the sales pitch."*, *"Build what makes systems hold together."*, *"The trend is the finding, not the number."*, *"A demo is not a product."*, *"Bring us something difficult."*
3. **Formulaic sales openers and closers:** *"Whether you need X or Y..."*, *"In today's fast-paced..."*, *"no sales sequences"*, *"no launch announcements, no thought leadership"*, or one-line summaries that restate the paragraph just read.
4. **Stock AI filler:** `digital transformation`, `seamless(ly)`, `game-changer`, `delve into`, `rich tapestry`, `bespoke digital solution`, `frictionless`, `without friction`, `unlock the power of`.

---

## 5. Genuine, Non-Repetitive FAQs

1. Every FAQ item must answer a genuine question a prospective customer, evaluator, or reader actually asks before acting (e.g., eligibility, confidentiality/NDAs, file formats, turnaround under deadlines, exclusions, ownership, edge cases, comparisons).
2. **Never copy-paste or lightly paraphrase the body copy above into an FAQ.** Deterministic checks fail if an FAQ answer shares a verbatim >= 12-word passage with non-FAQ body text, heavily duplicates another FAQ on the same page, or simply repeats its own question tautologically. Independent rubric review also checks that every FAQ adds genuine value for readers.
3. Omit FAQs entirely on archival, biographical, or purely historical pages where no buyer decision exists.

---

## 6. Commercial, Pricing & Structured Data Integrity

1. **Single source of truth for commercial claims:** Every page mentioning an offer's price, GST treatment (`ex GST` vs `incl. GST`), turnaround time, payment split, or scope boundary must match the site's canonical registry.
2. **Structured data & metadata hygiene:**
   - Valid JSON-LD with zero duplicate `@id` values and at most one `BreadcrumbList` per page.
   - Absolute `https://` URLs in all JSON-LD `url`, `contentUrl`, and `item` fields.
   - Single `<h1>` per page, non-empty `<title>` without double pipes (`| ... |`), concise `<meta name="description">` (50–175 chars), valid internal links, `<img alt>`, and E.164 `tel:+...` links.
   - Visible FAQ content must match `FAQPage` JSON-LD `mainEntity`.

---

## 7. Independent Cross-Model Review Gate

Every public route and `llms.txt` must pass an independent rubric review performed by a model from a **different model family** than the author model (`authorFamily !== reviewerFamily`), recorded in `.editorial-review-attestation.json` with a content hash matching the built HTML. Any edit to public copy, FAQs, metadata, or structured data invalidates the route's attestation until re-reviewed and passed.
