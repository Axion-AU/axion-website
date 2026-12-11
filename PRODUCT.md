# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Organisations evaluating technical help:** Technical leaders, founders, and operational decision-makers who need a fixed-scope second opinion (A$490), a platform discovery (A$9,900), system modernisation/rescue, or product engineering.
2. **Venture partners, collaborators, and investors:** People evaluating Axion's shared-prosperity thesis, commercial alignment, and venture track record.
3. **Public and policy stakeholders:** Visitors, clients, and regulators checking Axion's nine public operating commitments, AI disclosure, privacy practices, and honest venture status.

## Product Purpose

Axion Ventures is an independent, for-profit venture studio and software engineering studio founded by Ethan Cornwill in Melbourne, Australia (ABN 31 279 957 127). It builds software, engineering services, and ventures designed so commercial success follows from better outcomes for customers, workers, and communities.

## Positioning

Axion combines verified production engineering case studies (Fusion Engage, Fusion Signal, Transport Inequality Engine) with explicit public operating commitments (nine linked policy pages), transparent fixed-fee entry assessments (A$490 second opinion and A$9,900 platform discovery, AUD ex-GST), and unvarnished venture status disclosures where concepts on hold are stated plainly rather than dressed up as live products.

## Operating Context

- Static-first Astro 7 publication hosted on Cloudflare Workers (`@astrojs/cloudflare`), with server-side form handling on `/api/contact` and `/api/collaborate` via Resend.
- Self-hosted Umami analytics and Google Analytics via Google Tag Manager (GTM-5N4VZ5L7), with `?analytics=off`, Do Not Track and Global Privacy Control opt-outs; SlopCheck may display advertising. Disclose both in the privacy policy. Enquiries work without client-side JavaScript.
- Client work (assessments and scoped engineering) solves immediate problems for organisations and funds the studio's own venture development.

## Capabilities and Constraints

- **Assessments & Services:** Must preserve the A$490 second opinion (three working days from access) and A$9,900 platform discovery (two weeks from access), plus four engineering disciplines (technical discovery, product engineering, modernisation and rescue, AI and automation). Fees are in Australian dollars, excluding GST, and assessments identify issues needing further assurance without certifying a platform as safe for live use.
- **Ventures & Regulatory Accuracy:** Nexus, Forge and Zetto are the studio's current work and share the adaptive coach as a foundation. Public copy names that foundation and adds no detail about it. Nexus has no authorisation to take deposits and offers no financial products; that notice is retained. MunchRun remains paused and offers no delivery service; its route is preserved but it is not listed as current work.
- **Fusion Work (editorial):** Case studies and marketing copy for Fusion Engage, Fusion Signal and TIE describe the problem solved, the software designed and delivered, the engineering capability demonstrated and the outcome achieved. Do not volunteer relationship, association or compensation details, and do not invent commercial arrangements, endorsements or testimonials. Disclose only where legally required or material to a specific claim. Known gaps stay where they qualify a specific claim about the system; internal implementation detail and unnecessary caveats stay out of public copy. See `docs/project/decisions.md` D11.
- **Attribution & Ownership:** Ethan Cornwill brings 13 years of open-source software experience; his father, an occasional collaborator, brings 32 years in enterprise software environments; network contributors participate as confirmed in writing before an engagement starts. Client code, infrastructure, and accounts remain in the client's name.
- **Routes & Compatibility:** Preserve all public routes including `/slc` (`/`, `/about`, `/services`, `/assess`, `/slc`, `/work`, `/work/fusion-engage`, `/work/fusion-signal`, `/work/archive`, `/ventures`, `/ventures/nexus`, `/ventures/munchrun`, `/ventures/tie`, `/ventures/sparc`, `/ventures/zetto`, `/ventures/magnetlab`, `/ventures/merry-berry-acai`, `/policies`, `/policies/[slug]`, `/contact`, `/contact/thanks`), legacy redirects, `?topic=` preselection, and `/api/collaborate`.

## Brand Commitments

- Legal name: Axion Ventures (`Axion` wordmark).
- Contact email: `hello@axionventures.com.au`.
- Location: Melbourne, Australia (AEST).
- Core thesis: Shared prosperity — better outcomes for customers, workers, and communities; profit buys independence to build and reinvest.
- Tone: Direct, plain-English, verifiable, allergic to hype and dark patterns.

## Evidence on Hand

- Production MDX case studies: `src/content/work/fusion-engage.mdx` and `src/content/work/fusion-signal.mdx` (with real codebase metrics, architectural gates, and known gaps).
- Live public tool: Transport Inequality Engine (`https://transportscore.fusionparty.org.au` and `/methodology`).
- Nine public operating policies (`ethics`, `ai`, `privacy`, `commercial`, `open-source`, `product-design`, `security`, `outreach`, `venture-development`).
- Fixed-fee assessment offers (`A$490` second opinion, `A$9,900` platform discovery).
- **Absences (must never be fabricated):** No invented client testimonials, no unverified customer logos, no fabricated metrics or live-user claims for Nexus Mutual or MunchRun.

## Product Principles

1. **Equity of Humanity:** Everyone deserves dignity, fairness, and meaningful opportunity; examine who benefits and who bears the cost.
2. **Personal Liberty:** People should control their decisions, information, and resources; clear terms, usable exports, and clean exits.
3. **Evidentiary Allegiance:** Test assumptions, distinguish evidence from intent, and change course or stop when evidence calls for it.
4. **Calibrated Effort:** Match effort to the problem; reuse what works, start with the simplest useful test, and build what is genuinely missing.

## Accessibility & Inclusion

- WCAG 2.1 AA contrast compliance across all surfaces and interactive states.
- Full keyboard navigation, visible focus rings, skip-to-content link, and semantic landmarks.
- Respect `prefers-reduced-motion` across all transitions and interactive diagrams.
- Clean responsive layout down to 320px viewport width with zero horizontal overflow.
