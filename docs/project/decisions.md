# Decisions

Newest first. Each decision records what changed, why, and what it costs.

## D16 — Integrate Cloudflare Search for Agents via retrieval-only proxy and lazy command palette

**Decision:** Keep Cloudflare Search for Agents (`search-for-axion-au` at `search.axionventures.com.au` and `/.well-known/search`) retrieval-only without generative chat synthesis, serve human palette queries through a rate-limited, edge-cached `GET /api/search` proxy that strips raw JSON-LD blocks from chunks, lazy-load the Swiss `Cmd/Ctrl+K` palette on first open, document agent/MCP access at `/agents` and `public/llms.txt`, and run a separate on-demand 24-query retrieval benchmark (`npm run qa:search:benchmark`). **Why:** Staying within the 1,000 free semantic queries/month tier requires edge caching, debouncing, and keeping the benchmark out of CI, while proxying prevents upstream schema blocks from leaking into human excerpts and keeps analytics scrubbed of PII. **Cost:** Added `/api/search`, `/agents`, lazy palette chunk, and `robots.txt`/sitemap exclusions for utility routes; baseline measurements and limitations are tracked in [`search-for-agents-baseline.md`](search-for-agents-baseline.md).

## D15 — Separate internal operational documentation from public publications

**Decision:** External Axion writing, guides and marketing assets must frame work around what matters to prospective readers and clients rather than exposing internal engineering retrospectives, early prototype failure modes, pipeline version tags, commit hashes, or verification script names. Public publications distinguish clearly between prospective businesses or uncommissioned demonstrations and paying clients, never imply unmeasured commercial or customer losses, avoid artificial splits between AI assistance and software engineering, and state precisely what automated and manual checks verified without attributing decisions to named individuals without evidence. **Why:** Evidence-backed transparency means reporting reproducible technical measurements and scope limits accurately, not publishing internal QA logs as marketing copy. **Cost:** Internal postmortems stay in repository records (`docs/project/`, `_internal/`) while public writing stays customer-centred and verifiable. Applies to all existing and future external publications.

## D14 — SLC page design baseline

**Decision:** Restore the full-width display type, two-column editorial composition and explanatory copy as the `/slc` baseline. Motion is a one-time reveal on the existing demonstrations; it does not set section height or gate information on scroll position. **Why:** a viewport-locked, scroll-linked rebuild reduced legibility and made the page depend on interaction. The restored version holds up as a static full-page capture. **Cost:** the scroll-linked app demonstrations were removed; a small reserve interaction and visible before/after states were kept.

## D13 — Current ventures: Nexus, Forge and Zetto

**Decision:** The studio's current work and ventures are Nexus, Forge and Zetto, all built on the adaptive coach as a shared foundation. The home page and `/ventures` present the three by name and state only the shared foundation. Add no detail about the coach, and no purpose, capability or status claim for Forge beyond being in progress. Zetto leaves the archive and its detail page records it as in progress. Nexus moves from on hold to in progress; its notice that it has no authorisation to take deposits and offers no financial products is retained. MunchRun keeps its route but leaves the current list. **Why:** The founder confirmed the current focus. The Axion-AU GitHub organisation shows Zetto actively maintained; Nexus, Forge and the coach are not public repositories, so no further technical claims are available. **Cost:** the venture listing and homepage section were rewritten, two venture statuses changed, and no new detail was invented. Applies to public copy and to future venture content.

## D12 — Organisation-first copy

**Decision:** Public copy speaks as Axion using "we", "us" and "our". Customer enquiries, engagements and confirmations are not presented as handled exclusively by Ethan. Ethan is named only where his individual identity, professional experience or founder role is genuinely relevant, principally the About page. Contact and confirmation copy uses "We'll get back to you, usually within two business days" rather than a named reply. No individual is assigned to an enquiry unless that assignment is guaranteed, and no personnel, credentials or team capabilities are invented. **Why:** Axion operates as an organisation; naming the founder in routine transactional copy misrepresents how the work is done and narrows the studio to one person. **Cost:** a few contact, confirmation and email lines rewritten; the founder section on About is unchanged. Applies to the website, forms, confirmation messages, transactional emails and marketing materials, prospectively and retrospectively.

## D11 — Fusion work: present the work, not the relationship

**Decision:** Case studies and marketing copy for Fusion systems describe the problem solved, the software designed and delivered, the engineering capability demonstrated and the outcome achieved. Relationship, association and compensation details (including "related party", "not an independent commercial reference" and unpaid-work framing) do not appear in ordinary portfolio or marketing copy. No commercial arrangement, endorsement or testimonial is invented. A disclosure appears only where a law requires it or where it is material to a specific claim; the optional `disclosure` field in the work schema is reserved for that case. Retrospective edits removed the two case-study disclosures, the related-party lines on the home, work and services pages, and the unsupported licence and IP claim in the TIE venture copy. Internal implementation detail (repository, documentation, version control, known-gap registers) is either stated as a direct fact or left out; caveats are kept only where they qualify a specific claim about the system. **Why:** Axion did genuine engineering work for Fusion. The founder's association with the organisation and the unpaid nature of the work do not make that work less real or less useful as a portfolio example. Leading with the relationship hides the evidence a reader needs. This decision is settled; do not re-escalate it to the founder. **Cost:** two frontmatter fields and a few lines of page copy removed. Known gaps stay in the case studies because they qualify claims about the systems. Applies retrospectively to existing public copy and prospectively to every future page, case study and marketing asset.

## D10 — Experience strip creative direction

**Decision:** Rebuild the D9 strip as a two-column editorial composition: display-scale heading and link on the left, a hairline logo wall on the right. The wall grows with the data array, so more organisations can be added later. Logos keep generous optical size, a viewport-triggered stagger starts at 0.92 opacity, and hover or keyboard focus restores brand colour with an animated underline and arrow. **Why:** the first implementation was accurate but visually inert. The shadcncraft `social-proof-8` block was used as a structural reference only; it is licence-gated and would introduce a marquee-style cycling interaction that the brief excludes. No block code or dependency was added. **Cost:** one component and two utility classes; no new colours, fonts or dependencies. Fusion uses the founder-supplied official black landscape logo from fusionparty.space. Review captures are in `docs/project/reviews/`.

## D9 — Experience strip below the hero

> Superseded for public copy by D11: the strip stays, but its rationale no longer includes a related-party framing in copy.

**Decision:** Add a restrained organisational strip directly below the homepage hero. Fusion links to the case studies; MagnetLab links to the founder's experience on About. Violet Network is excluded until an engagement is signed and brand permission is obtained. **Why:** the strip shows the experience behind the studio without implying paid engagements or endorsements that do not exist. Fusion is a related party; MagnetLab is the founder's prior professional experience, not an Axion venture or client. **Cost:** previous MagnetLab copy that described a failed or archived Axion venture has been corrected; the route is preserved with accurate wording. Assets are the official Fusion wordmark from fusionparty.org.au and the MagnetLab mark from magnetlab.com.au, stored locally to avoid hotlinking.

## D8 — One enquiry path

**Decision:** Replace `/contact` and `/collaborate` (two forms, two API routes, two email templates) with one enquiry endpoint and one form. **Why:** the two flows ask for the same thing and have drifted. One path is easier to secure, test and improve. **Cost:** collaborate-specific copy moves onto the contact page as context, not a separate funnel.

## D7 — Portfolio: two featured case studies, one archive

**Decision:** Feature Fusion Engage and Fusion Signal. Keep a short archive for TIE, SPARC and PoliCRM where evidence supports it. Remove Magnetlab, Munchrun and Merry Berry Acai unless evidence arrives. Nexus remains a venture. **Why:** the brief prioritises recent, production, sophisticated work; old entries dilute the commercial proposition. **Cost:** fewer logos, stronger argument.

## D6 — Content in typed collections, not page-local arrays

**Decision:** Case studies live in `src/content/work/*.mdx` with a schema; services, ventures and archive entries live in typed data modules. **Why:** the old site repeated the same facts across home, ventures and detail pages, and contradicted itself. One source per claim.

## D5 — UI-SDK: evaluate, do not adopt by default

**Decision:** Record a written evaluation against the site's actual interaction needs. Use it only if a custom interaction justifies a beta dependency; otherwise use shadcn/ui primitives. **Why:** the brief forbids introducing it to satisfy a checklist.

## D4 — No dark mode

**Decision:** Ship one light theme. **Why:** the identity is a paper-like editorial surface; a dark variant would be a second brand, not an accessibility feature. Revisit if analytics show a real need. **Cost:** users who prefer dark mode get a light site; contrast and reduced motion are handled properly instead.

## D3 — Visual direction: paper, ink, oxide

**Decision:** Warm paper background, near-black ink, one oxide-red accent. Instrument Serif for display, Instrument Sans for text, DM Mono for data and labels. Hairline rules, a visible grid, numbered sections. **Why:** editorial confidence plus engineering precision, distinct from the blue-gradient AI-startup register and from the previous signal-blue palette. **Cost:** departs from the 2026 brand guidelines; those are updated alongside the site.

## D2 — Astro static-first on Cloudflare

**Decision:** Astro 7 with `@astrojs/cloudflare`, static rendering for every page, one on-demand endpoint for enquiries, React only for the form island. **Why:** the site is a publication, not an application; static output gives the best Core Web Vitals and the smallest attack surface. **Cost:** redirects must be verified in the deployed runtime, and the endpoint needs the Cloudflare adapter.

## D1 — Rebuild in place on a branch

**Decision:** Work on `rebuild/astro`, removing the Next.js app once the Astro app builds. **Why:** the repository is the deployment unit and history preserves the old implementation. A parallel directory would drift. **Cost:** the old site is not runnable on the branch after the swap.
