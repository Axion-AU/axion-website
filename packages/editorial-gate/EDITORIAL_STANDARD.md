# Axion Editorial Standard

**Version:** `1.2.0`
**Applies to:** `Axion-AU/axion-website`, all Axion Ventures web properties, and bespoke Australian small-business websites built by Axion.

This document is the binding, version-controlled editorial standard enforced by `@axion-au/editorial-gate`. Every public-facing page, component, article, research report, FAQ, metadata field, structured data block, and `llms.txt` entry must comply.

---

## 1. Audience & Voice

1. **Write for prospective customers first.** State clearly what the product or service does, who it is for, what they receive, how long it takes, and what it costs. Do not bury commercial clarity under internal philosophy or defensive caveats. Judge clarity against four reader outcomes: the reader receives relevant information, can locate necessary information, can interpret it correctly, and can act on it. Explain specialised terms where the reader needs them to interpret or act, and keep precise technical, legal or brand language where it is accurate and useful. Apply the Zero-Context Test to the rendered page alone, without relying on the brief, research pack, implementation history or author rationale. Read the opening viewport first, then the complete page, and check product identification, category clarity, functional clarity, audience clarity, value clarity and contextual dependency. Creative or aspirational headlines remain acceptable where surrounding content grounds them; do not turn this into a fixed headline formula. Distinguish stylistic slop (generic phrasing, repetition, embellishment, AI patterns) from semantic slop (missing context, ambiguous propositions, unexplained references, failure to communicate meaning); copy that passes stylistic checks but fails to communicate its purpose is not publication-ready.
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

Public copy changes should pass an independent rubric review performed by a model from a **different model family** than the author model (`authorFamily !== reviewerFamily`) before publication, via `npm run qa:review` against the built site. The review reports results directly; there is no signed attestation file and no key to manage, so a copy edit never blocks the build or CI.

---

## 8. Product Value, Release Accuracy and Launch Acceptance

This section applies before any new public product page, paid offer, catalogue placement or audio overview is published. It changes existing acceptance points rather than adding a new committee.

1. **Value brief:** The author records four lines in the issue or pull request: (a) the user, (b) their problem in plain words, (c) what the shipped artefact does today, and (d) the worked-example evidence that it works (real or clearly labelled realistic example, not fixture precision). A missing value brief means the page stays in draft.
2. **Blind-reader test:** A reviewer unfamiliar with the product reads only the page or audio transcript for 60 seconds, then answers: who is this for, what do they bring, what do they get back, and why install or pay. Record pass or fail in the pull request. A fail keeps the page in draft, or publishes it only as a clearly labelled preview or research note with no paid call to action.
3. **Claim-release reconciliation:** Public product pages describe only capabilities present in a named public release or tag that a person can install today. Anything on main, an evaluation branch or research snapshot belongs in a linked research note labelled as not a public release. Benchmark tables must state the same version as the installable release and report useful coverage, not only false-acceptance or precision without accepted claims. Never publish commit hashes or internal file paths.
4. **Abstention stop rule:** An honest limitation that empties the headline job is a launch stop condition, not a qualifying footnote. If an evaluation shows the engine cannot perform the headline job (for example, abstain-all on mapped prose claims), do not market or sell that job. Publish a narrower page that promises only the demonstrated checks with a worked example, or a clearly labelled research note.
5. **Regression tests for product pages:** Page tests assert the demonstrated value and release truth: the page names the user and problem, states the shipped release or tag, links a worked example, contains no unreleased-version benchmark claims, and carries no paid call to action for an unproven capability. Do not pin benchmark literals or commit hashes as required evidence.
