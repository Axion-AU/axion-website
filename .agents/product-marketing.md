# Product Marketing Context

**Document version:** v9
**Last updated:** 2026-12-26

> **Public vs internal editorial boundary (D15):** External Axion writing, guides and case studies are customer-facing publications, not internal engineering retrospectives. Do not expose internal QA failures, pipeline labels, commit hashes, or verification scripts; never conflate prospects or demonstrations with clients; never imply unmeasured customer losses; avoid artificial AI-versus-engineering splits; state reproducible evidence and scope limits precisely without attributing decisions to named individuals without evidence.

> **Current ventures (D13):** Nexus, Forge and Zetto are the studio's current work. They share the adaptive coach as a foundation; public copy states that and nothing more about it. Do not invent details about Forge or the coach. Nexus has no authorisation to take deposits and offers no financial products, that notice is legally required and stays.

> **Standing editorial decision (D11, settled):** Present Fusion work on its merits, the problem solved, the software designed and delivered, the engineering capability demonstrated and the outcome achieved. Do not volunteer relationship, association or compensation details in portfolio or marketing copy, and do not invent commercial arrangements, endorsements or testimonials. Disclose only where legally required or material to a specific claim. Do not leak internal implementation detail into public copy, and do not add caveats that do not qualify a claim. This is settled; do not re-escalate it to the founder.

> Source note: this document was auto-drafted from the repository (live site copy, `PRODUCT.md`, `docs/project/`, `src/data/`, content and policies). Items marked **MISSING** or **UNVERIFIED** were not found in the repo and must not be invented. Customer-verbatim language and competitive capability claims are still pending research.

## Product Overview

**One-liner (current, live):** Axion is an independent software engineering studio and venture builder in Melbourne. Live hero: "Build it right. Know if it is." Support line: "Engineering partnership and software assessment from Melbourne."

**Positioning direction under evaluation (not approved copy):** "You built it with AI. We'll make it ready for customers." Axion becomes the destination for founders who built with Claude Code, Codex, Cursor, Lovable, Bolt, Replit or GitHub Copilot and need a commercially viable, professionally designed, production-ready product. Status: **UNVALIDATED**, do not treat as settled positioning until researched and approved. Partial support already exists in live copy: `/services` describes "AI-built application rescue and production hardening", and four evidence-backed posts target AI-built app failure and readiness queries.

**What it does:** Client engineering (On-call Forward Deployed Engineering: decide what to build, build and ship, harden and rescue, maintain and evolve), self-service and fixed-fee assessments (SlopCheck; A$390 quote review; A$690 second opinion; A$4,900 platform discovery), and a small number of Axion-owned ventures. Client work funds venture development.

**Assessment inputs (founder-confirmed 2026-12-09):** SlopCheck accepts public GitHub repositories, local private ZIP archives and published web URLs. Live URL analysis is a real capability; do not describe SlopCheck as source-code-only.

**Product category:** Software engineering studio / technical assessment; shelf terms under investigation: "AI app audit", "vibe coding cleanup", "AI app rescue", "AI code review Australia".

**Product type:** Services + self-service software product (SlopCheck) + ventures.

**Business model:** Fixed-fee assessments and milestone-based engineering, in AUD. Published fees: SlopCheck Free A$0; full-tree report A$79 incl. GST; quote review A$390 ex GST (2 working days from receiving the agreed quote documents, one or two short quotes for the same project); second opinion A$690 ex GST (3 working days from access); platform discovery A$4,900 ex GST (2 weeks from access); local business website packages: Launch A$199 (professional single-page website); Business A$499 (up to five pages); Growth A$999 (custom multi-page website with integrations); managed hosting A$15 per month (hosting and basic maintenance). Note: A$490 ex GST is Tender Check (tender and grant claim verification), a different offer, not Second Opinion. No new pricing without founder approval.

**Local business website packages (AX-216, approved by the General Manager 2026-12-26):** Launch A$199 for a professional single-page website; Business A$499 for up to five pages; Growth A$999 for a custom multi-page website with integrations; Managed hosting A$15 per month for hosting and basic maintenance. These four price points are the canonical offer for the AX-216 bespoke local business website sales experiment.

## Target Audience

**Target companies:** Founders and small teams with a working AI-generated prototype; operations directors and senior managers with a failing, unfinished or expensive-to-change system; organisations evaluating a vendor quote or rebuild. Melbourne/Australia is the stated base; `areaServed: Australia` in schema.

**Decision-makers:** Founders, technical leads, engineering managers, operations directors. Secondary: venture partners/collaborators/investors, and public/policy stakeholders checking the nine published operating commitments.

**Primary use case (current):** Decide what to build, get an independent second opinion before committing budget, and get fragile or stalled software into a state customers can use.

**Jobs to be done:**
- "Tell me whether this quote, architecture or build is sound before I pay for it."
- "Turn a demo that works into a product customers can actually use."
- "Stabilise the system we depend on without a needless rewrite."
- "Keep it maintainable after launch, with the code and accounts in our name."

**Use cases:** Build vs buy decision; vendor-quote review; AI-generated prototype hardening; stalled vendor build rescue; post-launch maintenance; self-service assessment of a public GitHub repo, a local private ZIP, or a published web URL.

**Missing:** No interview-derived ICP or JTBD research in the repo. Treat the above as hypothesis until customer research is done.

## Personas

These are **inferred from positioning and site copy, not interview-derived**. Validate before using as a basis for copy.

| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| User / founder with an AI-built app | Getting something customers will pay for, quickly | A demo that looks finished but breaks on real use | Written assessment that names what to keep, improve, remove and defer |
| Champion (technical lead / senior engineer) | Not inheriting an unmaintainable mess | Unclear scope, fragile auth and data paths | Readable findings with evidence and a costed next step |
| Decision maker (founder / ops director) | Spending budget on the right thing | Cannot evaluate a vendor quote or rebuild case | Independent recommendation with no follow-on obligation |
| Financial buyer (small business owner) | Fixed, bounded cost | Open-ended consulting and lock-in | Published fixed fees; scope and fee agreed in writing first |
| Technical influencer (external engineer / advisor) | Standards, ownership, testability | Code and infrastructure held by a vendor | Client owns code, infrastructure and accounts; portable brief for any partner |

## Problems & Pain Points

**Core problem:** A technically working application can still fail commercially. The brief names three overlapping dimensions of "AI slop": product slop (scope creep, feature bloat, speculative functionality, unclear purpose), experience slop (generic UI, poor UX, robotic copy, weak branding, conversion friction) and engineering slop (fragile architecture, vulnerabilities, technical debt, unfinished functionality). Most AI code review treats this as an engineering problem only.

**Why alternatives fall short:** Verified from competitors' own pages: the closest fixed-fee, fast-turnaround audits (Rocket Lab, Jiffi, Rangefront, Software Co) concentrate on security, code and journeys; Rocket Lab and Jiffi explicitly test the running app. None of those published audit pages describes copywriting or conversion assessment, and accessibility is not verified as part of an audit. **Inference, not a claim of absence:** copy and product-strategy assessment appears to be an open gap. Do not claim any competitor lacks a capability without checking its current site.

**What it costs them:** Wasted engineering spend on features nobody uses; a product that looks unfinished and loses trust; rework after a fragile demo meets real users; delayed or abandoned launch. These are reasoned consequences, not measured customer costs.

**Emotional tension:** Founders are attached to what they built and uncertain whether to fix or rebuild. **MISSING:** no verbatim customer language in the repo.

## Competitive Landscape

Researched 2026-12-09 from primary company sites, GitHub and archived pages. Search ranking and AI citation share were **not measured**; "visibility" below means observable on-site signals only.

**Direct, whole-app, fixed-price, fast turnaround:**
- **Rocket Lab** (`rocketlab.com.au`, Australian app agency, not the space company), App Rescue Report, A$2,950+GST up to 50k lines / A$4,900 for 50 to 150k, 5 business days from access. Tests three journeys live on staging; score /100 includes UX; backlog with hour estimates; "rescue-or-rebuild" verdict. Also AI code review A$8,900 and retainer A$3,900/month.
- **Jiffi** (`jiffi.co`), Vibe Code Audit for Claude Code/Cursor/Lovable/Bolt apps; A$6,000+GST internal / A$10,000+GST customer-facing, 4 to 5 days; "tests it like a stranger", logs out and tries every user role; ISO/IEC 27001 certified; always-on review from A$2,500/month.
- **Rangefront Labs** (`rangefrontlabs.com.au`), audit → stabilise → repair → plan, follows a flow "from the screen through to the stored record"; no published audit fee, scope/fee agreed first.
- **Software Co** (`softwareco.com`), Vibe Code Cleanup, AI App to Production, Product Planning, UX/UI design, venture studio; pages are JS-rendered, so delivery detail is not verified.

**Secondary, code/PR and runtime security tooling:** CodeRabbit (Verify generates and runs user journeys with screenshots), Qodo (governance for AI-generated code), Greptile (TREX tests in sandbox), Aikido Security (AI pentesting/DAST on running apps, autofix), Snyk (tests running apps against real attacks), Sonar (remediation agent). None publish UI/UX, copy or product-strategy assessment.

**Adjacent specialisms:** Cythera (OWASP source-code review, pentesting, ISO 27001), Black Shard (secure code review with re-review, published repo telemetry), Digitech (identity unresolved; cyber/critical-infrastructure candidate only), TPR Media (no current primary source found), VibeZero (parked domain; identity unverified).

**Implication:** fixed-fee audit prices in this set run roughly A$2,950 to 10,000 with 4 to 5 day turnarounds. Axion's A$690 second opinion is a narrower, lower-cost entry point, not a like-for-like substitute; say so plainly rather than implying equivalence.

**Rule for all downstream copy:** absence from a search result is not evidence a competitor lacks a capability. Mark unknowns as "not verified". No fabricated comparisons or superiority claims.

## Differentiation

**Key differentiators:**
- Product problem, not just code problem: scope, purpose, UX, design, copy, conversion and commercial viability alongside engineering and security.
- Simple, Lovable, Complete (SLC) applied systematically to AI-generated software; Jason Cohen's original framework is attributed, not claimed as Axion's invention.
- Willingness to recommend deleting software. Keep / Improve / Remove / Defer for every significant feature. Feature count and LOC are not maturity evidence.
- Assessment examines the running application wherever possible, not only source code.
- Findings distinguish verified failures, potential risks, subjective design recommendations and items that could not be assessed. No arbitrary scoring or claimed scientific precision.
- Explicit launch-readiness verdict; critical security, privacy and data-integrity failures remain release blockers regardless of design quality.
- Client ownership: code, infrastructure and accounts stay in the client's name; portable brief usable with any build partner.
- Honest about limits: assessments do not certify a system as safe for live use; publish known gaps; no invented testimonials, logos or metrics.

**How we do it differently:** Engineering judgement, product discipline and design standards applied to AI-assisted development. Axion is itself AI-native and is not positioned against AI-assisted development.

**Why that's better:** A product that is simple, usable, trusted and actually finished is more likely to be bought and cheaper to support; a system the client can maintain does not create permanent dependency.

**Why customers choose us:** Evidence on hand is published and checkable (case studies with real metrics and named limitations). *No customer-stated reasons recorded yet, MISSING.*

## Objections

Anticipated, not observed in sales. Validate with real enquiries.

| Objection | Response |
|-----------|----------|
| "The AI agent already reviewed it." | Static review answers structural questions; SLC also examines scope, UX, copy, the running app and whether the product is ready for customers. State what each can and cannot see. |
| "Will you rewrite everything?" | No. Every significant feature gets Keep, Improve, Remove or Defer. Deleting software is a legitimate recommendation, and a rewrite is not the default. |
| "Is this a penetration test / certification?" | No. Assessments identify issues needing further assurance; they do not certify a system as safe for live use. Critical security findings are still release blockers. |
| "Why pay when the app looks fine?" | Visual polish is not good UX and is not completeness. Check journeys, auth, payments, data integrity and copy before launch. |
| "Can you just make it prettier?" | Design work is included in the product assessment, but it is assessed alongside purpose, scope and reliability rather than sold as decoration. |

**Anti-persona:** Anyone wanting a cosmetic reskin of a product whose purpose is unsettled; anyone seeking a formal IRAP/penetration-test certificate; anyone wanting speculative features added because AI made them cheap; anyone expecting fabricated references or guaranteed commercial outcomes.

## Switching Dynamics

**Push:** A demo that fails under real use; mounting maintenance cost; a vendor quote that cannot be evaluated; features added without a decision about value.
**Pull:** A single written verdict covering product, experience and engineering; fixed fees; direct access to the people doing the work; work that can be handed to any team.
**Habit:** "The agent can just add that feature"; the current toolchain is fast; sunk effort makes deletion feel wasteful.
**Anxiety:** Fear of losing momentum, of an open-ended consulting bill, of being told to delete work, of a vendor lock-in, of a design that still does not convert.

## Customer Language

**How they describe the problem (verbatim):** **MISSING**, no customer interviews, transcripts or testimonials in the repo. Do not invent quotes.

**How they describe us (verbatim):** **MISSING.**

**Axion's own working language (from live copy, usable as a starting register, not customer evidence):**
- "Build it right. Know if it is."
- "Know what you are standing on."
- "Know whether your software is actually any good."
- "You work with the people doing the work."
- "Code, infrastructure and accounts stay in your name."
- "Before you accept a developer's quote or commit to a rebuild, get an independent engineering second opinion." *(uncommitted working copy on `/assess`; confirm before treating as live)*

**Words to use:** second opinion, written recommendation, fixed fee, working software, scope, handover, evidence, known gaps, in production / internal deployment (as applicable), client owns.
**Words to avoid:** solutions, digital transformation, AI-native as a mood, "transform", ethics as a badge, unnamed competitors ("agencies", "the industry"), invented drama, slogans, two-part reveals, closing summaries, triads for rhythm, em dashes as connectors. From `docs/project/editorial-guide.md`. Also avoid, in public copy: relationship or compensation detail about Fusion (D11); references to internal repositories, documentation or registers; caveats that do not qualify a claim; and founder-centric framing. Speak as "we", "us", "our" for Axion and name Ethan only where his individual identity, professional experience or founder role is relevant (D12). Do not imply a named person handles an enquiry unless that is guaranteed, and do not invent personnel or credentials.

**Glossary:**
| Term | Meaning |
|------|---------|
| SLC | Simple, Lovable, Complete, Jason Cohen's product philosophy; Axion applies it to AI-generated software |
| Product slop | Scope creep, feature bloat, speculative functionality, unclear purpose |
| Experience slop | Generic UI, poor UX, robotic copy, weak branding, conversion friction |
| Engineering slop | Fragile architecture, vulnerabilities, technical debt, unfinished functionality |
| On-call FDE | Ongoing engineering partnership with continuity, scaled up or down as needed |
| SlopCheck | Self-service software assessment; free in-browser scan and A$79 full-tree report. Accepts public GitHub repos, local private ZIPs and published web URLs |
| Quote review | A$390 ex GST fixed-fee verdict on one or two short quotes for the same project, in 2 working days from receiving the agreed quote documents |
| Second opinion | A$690 ex GST fixed-fee review of one technical decision, with a one-page recommendation within 3 working days of receiving access |
| Platform discovery | A$4,900 ex GST fixed-fee two-week investigation ending in a costed, portable brief |
| Launch (local business website) | A$199 fixed-fee professional single-page website |
| Business (local business website) | A$499 fixed-fee website of up to five pages |
| Growth (local business website) | A$999 fixed-fee custom multi-page website with integrations |
| Managed hosting | A$15 per month for hosting and basic maintenance |
| Keep / Improve / Remove / Defer | The four recommendations for every significant feature |

## Brand Voice

Source: `docs/project/editorial-guide.md` and approved copy deck, not invented adjectives.

| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Plain and concrete | Australian English, active verbs, explain a term on first use | Jargon, vague category language | "We review the existing system, speak to the people who use it, test the assumptions in the brief." |
| Evidentiary | Say what is verified, qualified or not true | Certainty, "proven" where only intent exists | "Internal deployment. The repository describes source behaviour, not a verified production deployment." |
| Direct, not performed | State the point once, with the reason | Slogans, two-part reveals, performed informality | "Fees in Australian dollars, excluding GST. Scope and fee are confirmed in writing before work begins." |
| Small and accountable | "We" for Axion; direct access; name limitations | Huge-team theatre, account-manager distance | "The person who scopes the work is involved in building it." |
| Unhyped | Short sentences that carry facts | Em dashes as connectors, invented drama, forced triads | "In progress. No users or revenue claimed." |

**Tone by context:**
- Support: practical, specific about what happens next and what is needed.
- Launch: restrained; announce the fact and its limit, not a superlative.
- Errors: name the failure, the impact and the next step; no blame or drama.
- Sales: fixed scope, fixed fee, honest fit; say when it is not a fit.
- Social: one useful observation, no engagement bait.

**Terms we own:** Simple Lovable Complete / SLC; product, experience and engineering slop; keep/improve/remove/defer; second opinion; platform discovery; SlopCheck; On-call FDE.
**Never use (and why):** "transform" (editorial guide prefers modernise/repair); "AI-native" as mood (abstract category language); "ethical" as a badge (describe the mechanism); invented testimonials or logos (explicitly forbidden in `PRODUCT.md`); claims that a system is certified safe, exactly-once, or has users/revenue when it does not.

**Dash punctuation (standing rule, 2026-12-15):** Dash punctuation is prohibited in all Axion authored content, at the same severity as decorative eyebrows. Never use an em dash, en dash, spaced hyphen, double hyphen or visually equivalent character as punctuation, and never substitute one dash form for another to circumvent this rule. Rewrite naturally with full stops, commas, colons or sentence restructuring. Any violation is an automatic QA failure and critical release blocker regardless of overall quality score. Existing content is subject to proactive remediation. Permitted: legitimate compound word hyphenation, mathematical notation, technical syntax and verbatim source quotations. Run the deterministic gate on authored text before QA sign off.

## Proof Points

**Metrics:** Fusion Engage, ~425 source files, ~126,000 lines of TypeScript/Astro, 54 documented collections, 74 API route files, 109 handlers, 108 test files; content hashes bind ballots to exact wording. Fusion Signal, 43 migrations, 36 application tables, 102 route declarations, four cron schedules, ~27,000 lines of JS across 124 files, ~147 test files, 46 monitored sources; measured failure: ~7,000 draft rows against ~430 posts in one month, top source 29.5% of intake. SlopCheck v4.3.0, calibration and held-out validation on pinned OWASP BenchmarkPython (1,230 cases, 14 CWEs); four-area fixtures with 4 TP / 0 FP / 0 FN / 4 TN on both splits. **Use only with the stated limits and caveats.**

**Customers:** Fusion Party Australia, the organisation Axion designed and built Engage, Signal and the Transport Inequality Engine for. Public tool: Transport Inequality Engine. **No independent customer logos, endorsements or testimonials, do not invent.** Describe the work, not the relationship (D11).

**Testimonials:** None on hand. **MISSING. Do not fabricate.**

> No verified customer quote available.

**Value themes:**
| Theme | Proof |
|-------|-------|
| Complex governance engineering | Engage case study with versioned wording, ballots, outbox, known-gaps register |
| Honest operational limits | Signal auto-approval off by default; "retry protection, not exactly-once"; Nexus in progress with no users or revenue claimed |
| Bounded commercial commitment | Published fixed fees and written scope; one-page second opinion in 3 working days |
| Assessment credibility | SlopCheck calibration methodology published with labelled splits and held-out results |
| Client control | Code, infrastructure and accounts in client name; nine public operating policies |

## Goals

**Business goal:** Revenue generation is the immediate priority. Prefer service delivery over speculative platform development; client work funds venture development.

**Conversion actions:** Run SlopCheck free → order A$79 full-tree report → book A$390 quote review or A$690 second opinion → book A$4,900 platform discovery → guided project enquiry (`/contact`, deterministic intake → Attio) → scoped engineering engagement → ongoing maintenance.

**Current metrics:** **MISSING**, no analytics, advertising scripts or conversion baselines in the repo (by design). Do not infer performance.

## Paid Ads

**SlopCheck runs advertising.** The site also uses self-hosted Umami analytics and Google Analytics via Google Tag Manager (GTM-5N4VZ5L7), with `?analytics=off`, Do Not Track and Global Privacy Control opt-outs. The ad platform, spend, pacing, target CPA/ROAS and hard floor are **MISSING**, get them from the founder before recommending budget or bid changes. Campaign naming and conversion values are **MISSING**. Until then the agent may read and report, but must not change budgets, bids, tracking, campaigns or launch ads.

## Learnings

No marketing tests are recorded in the repo. Add rows only when a test reaches its planned sample, a pattern recurs across two or more campaigns, or the founder makes a decision with a reason that future drafts must respect.

| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| | | | | |

## Changelog

*Newest first. One line per revision: what changed and why.*
- v9 (2026-12-26), Registered the AX-216 local business website packages as the canonical offer approved by the General Manager on 2026-12-26: Launch A$199, Business A$499, Growth A$999 and Managed hosting A$15 per month. Added them to the Published fees line and the fee schedule glossary.
- v8 (2026-12-15), Standing organisation wide rule: dash punctuation prohibited in all Axion authored content at eyebrow severity, with substitution treated as the same violation, automatic QA failure enforcement, proactive remediation of existing content, and stated permissions for compound hyphenation, mathematical notation, technical syntax and verbatim quotations. This file was remediated to pass the deterministic dash gate.
- v6 (2026-12-11), Recorded analytics and advertising reality: Umami plus Google Analytics via GTM, opt-outs, and ads in SlopCheck. Updated the Paid Ads section to MISSING for unreported account details and set a read-only agent boundary. No positioning change.
- v5 (2026-12-09), Recorded D13: Nexus, Forge and Zetto are current work on a shared adaptive coach; public copy names the foundation only. No invented detail.
- v4 (2026-12-09), Recorded settled editorial decisions D11 (Fusion work described on its merits, no relationship or compensation detail) and D12 (organisation-first copy, first-person plural, Ethan named only where individually relevant); removed related-party caveats from public copy. No positioning change.
- v3 (2026-12-09), Replaced the pending competitive landscape with primary-source findings on direct and tool vendors; rewrote "why alternatives fall short" as verified facts plus a labelled inference. No positioning change.
- v2 (2026-12-09), Corrected SlopCheck inputs to include published web URLs after founder confirmation, and noted existing live copy supporting the AI-app rescue direction. No positioning change.
- v1 (2026-12-09), Initial context auto-drafted from the codebase ahead of the SLC positioning initiative. Records current live positioning, published fixed fees, evidence and voice rules; flags the proposed AI-app positioning as unvalidated and customer language, competitive verification and conversion metrics as MISSING.
