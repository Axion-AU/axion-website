# Engage — research dossier

**Prepared:** 18 November 2026 · **Repository:** `/Users/ethan/Documents/Coding/Engage` at `main`, commit `08f9295` · **Production:** https://engage.fusionparty.org.au (per README; not independently reached).

> Editorial note: section 7 is evidence about ownership, not public copy. Decision D11 settles how Fusion work is presented: describe the problem, the software, the engineering and the outcome. Do not carry relationship or payment analysis into case-study or marketing copy.

## 1. What Engage is

Engage is Fusion Party Australia's participation platform: a server-rendered site where visitors read proposals and published policy, submit priorities and contribute stories; verified members deliberate, amend wording and vote in formal ballots; authorised officers bind ballots, certify results, ratify and publish policy. It separates deliberation stances (`support`, `concern`, `amendment`, `comment`) from ballot choices (`approve`, `abstain`, `reject`), and a ballot from a decision and from published policy (`README.md:9-18`; `docs/product/overview.md:17-33`). It serves public contributors, members at three verification states, branch and national officers, and read-only integrators (`product/overview.md:35-51`).

## 2. Verified facts

| Claim | Evidence | Status |
|---|---|---|
| Astro 7 SSR (`output: "server"`, Node standalone), React 19 islands, Tailwind 4 | `package.json:38-64`; `astro.config.mjs:11-16`; `docs/architecture/overview.md:5-20` | implemented |
| Production is a Dockerised Node server on Coolify; a separate NUC path uses GitHub Actions/GHCR | `README.md:47-53`; `docs/architecture/build-deploy-operations.md:153-158`; `docs/engage-production-cutover-2026-11-08.md:3-20` | implemented |
| MongoDB 6 driver, no ORM; in-memory database only as a dev/test fallback | `package.json:59`; `docs/architecture/data-and-persistence.md:7-16` | implemented |
| 54 documented collections cover proposals/revisions, votes, results, quorum snapshots, policy registry, branches, RBAC, notifications and Sense Box | `docs/architecture/data-and-persistence.md:18-88` | implemented |
| Better Auth 1.7: email magic link, conditional Google OAuth, passkeys; sessions re-resolved per request | `package.json:40-41,55`; `src/lib/auth.ts:85,158-174`; `architecture/overview.md:126-130` | implemented |
| Membership is `pending`/`verified`/`suspended`; `canParticipate` is exactly `verified`; manual and CRM verification are separate | `docs/domain/domain-model.md:86-98`; `docs/architecture/api-and-authorisation.md:123-129` | implemented |
| Wording is stored as immutable revisions: SHA-256 content hash, parent chain, four hashed fields | `docs/domain/domain-model.md:185-199`; `src/lib/proposal-revision.ts:37-40,59-61` | implemented |
| A ballot binds to one exact revision; binding is idempotent and never reassigns votes recorded against other wording | `src/lib/ballot-binding.ts:1-90,117-126`; `capability-matrix.md:117` | implemented |
| Substantive edits are blocked once a ballot opens or votes exist; a zero-vote return clears the binding | `src/lib/proposals-store.ts:664-731,856-888` | implemented |
| Deliberation stances, comment votes and formal ballots are stored and presented separately | `README.md:18`; `docs/domain/domain-model.md:210-231` | implemented |
| Amendments have their own immutable revisions and lifecycle (resolve, reject, withdraw, ballot, accept, apply) | `docs/domain/domain-model.md:244-288`; `capability-matrix.md:99-108` | implemented |
| Stale/conflict detection compares the base against the latest revision; block suggestions quote exact paragraphs | `src/pages/api/amendments.ts:181-226`; `src/lib/amendment-suggestions.ts:111-137` | implemented |
| Inter-amendment precedence is visible but undecided; same-block collisions need officer resolution | `docs/status/known-gaps.md:97-103`; `capability-matrix.md:106` | partial |
| Policy Registry supports ratify (national only), publish, withdraw and supersede; a fresh install has 78 seeded **proposals** and an **empty** registry, with no national baseline import | `capability-matrix.md:142-160`; `docs/domain/domain-model.md:323-336`; `README.md:12` | partial |
| Nine branches seeded; following is not membership; branch ballots need exact active membership | `docs/domain/domain-model.md:104-136`; `src/lib/branch-participation.ts:601-700` | implemented |
| Two-tier quorum applies to ballots closing on/after 16 Nov 2026, with one immutable closure snapshot per ballot | `src/lib/quorum.ts:5-30`; `capability-matrix.md:130-134` | implemented |
| Certification recomputes the outcome from bound votes and refuses unbound/unreadable votes; override needs a written reason | `src/lib/ballots.ts:999-1100`; `known-gaps.md:105-113` | implemented |
| Sense Box: Turnstile/rate-limited public submission, review-then-publish, private status receipt, one priority may inform several proposals | `src/pages/api/sense-box.ts:12-13,56-64`; `src/lib/sense-box.ts:71,205,305`; `capability-matrix.md:22-26` | implemented |
| Notification outbox: unique dedupe key, 5-minute lease, five bounded attempts, two-year retention, eligibility re-checked at drain | `src/lib/notification-outbox.ts:22-70,699-703`; `known-gaps.md:75-85` | partial |
| RBAC has 24 permission keys and three system roles; ballot commands use a central route-policy table, but older keys remain unenforced | `api-and-authorisation.md:190-230,256-266` | partial |
| Public API v1 serves published policy only, with ETag/304, canonical `Link`, immutable revision caching and OpenAPI 3.1 | `api-and-authorisation.md:231-254`; `src/pages/api/v1/openapi.json.ts:5-30` | implemented |
| Tests: 108 files, 305 `test(...)` and 653 `it(...)` cases; CI runs check, docs links, build, MongoDB 8.0 replica set and five Playwright journeys | `package.json:18-20`; `.github/workflows/ci.yml:17-84` | implemented |
| Horizon tokens and 25 components in `src/components/ui`; WCAG 2.2 AA is a written requirement, not an audited result | `DESIGN.md:1-60`; `AGENTS.md:152-190,234-235` | partial |
| Encrypted votes (AES-256-GCM + blind index) exist but are off by default; default deployments store plaintext | `data-and-persistence.md:282-293`; `capability-matrix.md:138` | partial |
| A lifecycle scheduler advances deliberation and closes ballots, but no scheduled task is enabled in Coolify production | `data-and-persistence.md:259-270`; `known-gaps.md:214-224` | partial |

`capability-matrix.md`/`known-gaps.md` are in `docs/status/`; `architecture/overview.md`/`data-and-persistence.md` in `docs/architecture/`; `governance-model.md`/`governance-lifecycle.md` in `docs/domain/`.

## 3. Engineering story

**Wording as evidence.** Votes never attach to a mutable document. `proposal-revision.ts` hashes a fixed-key JSON snapshot with SHA-256, and the hash identifies the wording. `ballot-binding.ts` binds a ballot to one revision under a decision-event reference: retries are idempotent, conflicting bindings are refused, and votes naming another revision are never reassigned (`:117-126`). If wording changes before any vote, the binding is cleared and re-made; once votes exist, `assertProposalUnlocked` blocks the edit (`proposals-store.ts:664-731`).

**Detecting amendment drift.** At submission the server records the base revision, reconstructs whole-field changes, and compares base with latest. Changed fields mean `conflict`; a moved base means `stale`; otherwise `proposed` (`src/pages/api/amendments.ts:181-226`). Block-anchored suggestions quote the exact paragraph and, for insertions, the blocks either side, so rebase can place text between its anchors or refuse rather than guess (`amendment-suggestions.ts:111-137`).

**Eligibility at the moment of voting.** One predicate, `getProposalEligibility`, drives lists, digest emails, vote casting and notification audiences (`branch-participation.ts:601`). National ballots admit any verified member; branch ballots need a recognised branch and active membership; followers are told they are ineligible. Applying an amendment claims it with a lease before writing, and a failure releases the claim (`admin/amendments/apply.ts:35-126`).

**Fan-out that cannot break a ballot.** Governance transitions commit first; notification rows are written after. One unique key per member per event, a claim lease, exponential backoff (1/2/4/8 min, fifth failure terminal) and a TTL that never deletes unresolved work (`notification-outbox.ts:22-70,699-703`). Eligibility is recomputed at drain, so revoked memberships are suppressed.

**Certification is not the tally.** `recordFormalDecision` recomputes the outcome from votes bound to the exact revision, refuses live/unclosed ballots and unbound or undecryptable votes, and will not let an officer override a quorum failure (`ballots.ts:999-1100`). The public tally is a separate projection for list reads: single `$inc` writes, transactional revision moves, compare-and-set recounts capped at three attempts (`ballot-tallies.ts:9-40`).

**Authority as a route table.** Ballot commands are typed objects with one required permission and declared scope; `route-policy.ts` is the single route-to-command map, and a test fails when a governed route is undeclared or its permission diverges (`api-and-authorisation.md:146-188`). Coverage is incremental, not total.

## 4. Scale and complexity signals

Measured with shell commands in the repository on 18 Nov 2026.

- **Source:** 425 files under `src` (346 `.ts`/`.tsx`, 79 `.astro`), 125,874 lines — `find src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.astro' \) | wc -l`, then `xargs wc -l`.
- **Tests:** 108 `*.test.ts` files; 305 `test(` plus 653 `it(` declarations — `rg -n '^\s*test\(' src --glob '*.test.ts' | wc -l` and the same for `it(`.
- **API:** 74 route files exporting 109 handlers — `find src/pages/api -type f -name '*.ts' | wc -l`; `rg -c '^export const (GET|POST|PUT|PATCH|DELETE|ALL)'`.
- **Data:** 54 documented collections; 54 literal `db.collection("…")` names plus 12 constant-held names (66 total) — `rg -o 'collection\("[a-z_]+"\)' src | sort -u`.
- **Operations:** 3 admin migrations, 37 scripts, 78 seeded proposals, 85 docs pages, 175 commits — `ls scripts/*.ts scripts/*.mjs | wc -l`; `git rev-list --count HEAD`.

## 5. Honest limitations

A case study must not claim more than the repository enforces.

- **The registry is empty on a fresh install.** The 78 seeds "are proposals and governance resolutions, not adopted policy" (`README.md:12`); national baseline import is absent (`known-gaps.md:250-254`).
- **Notifications are not comprehensive.** `governance_outcomes` remains unwired, and "no production scheduler is configured, so no notification is delivered there yet" (`known-gaps.md:75-85`).
- **RBAC is partial.** "Several permission keys are declared but unused; some routes still use `isAdmin`/`isStaff`/`isBranchAdmin`" (`known-gaps.md:57-61`).
- **No eligibility snapshot at ballot open.** It is checked at vote time (`capability-matrix.md:123`), so no historic electorate roll exists.
- **Same-block amendment precedence is unresolved**, requiring an officer decision outside the workflow (`known-gaps.md:97-103`).
- **Vote secrecy is configuration-dependent.** The docs do not "guarantee ballot secrecy against a determined administrator in every configuration" (`product/overview.md:133`).
- **Accessibility is a requirement, not an audit.** A readiness audit measured contrast ≥6.37:1, but "no axe/Lighthouse pass was executed" and no full assistive-technology claim is made (`engage-ui-refinement-2026-11-09.md:90`; `proposal-experience/verification.md:31`).
- **No general API rate limiting, metrics/tracing, or election-officer role** (`capability-matrix.md:140,207-209`). Docs also lag code: the matrix says "Set a deadline for a new ballot — **Not implemented**" (`capability-matrix.md:125`), while `proposals-store.ts:807-811` writes deadlines and `lifecycle-schedule.ts` supplies a 30-day default.
- Do not describe Engage as AI-powered, a membership system of record, an identity provider, or live-integrated with Signal/Horizon CMS (`product/overview.md:123-134`).

## 6. Suggested case-study angles

1. **"A vote is not a decision."** *Building software that refuses to confuse a poll with a decision.* Five-stage lifecycle, separate result/ratification/publication acts, and resolutions that never enter the registry (`domain-model.md:168-181`; `product/overview.md:110-121`).
2. **"Wording is evidence."** *How to stop a vote being reinterpreted after the fact.* Hash-addressed revisions, binding events, edit locks and zero-vote rebinding (`proposal-revision.ts`; `ballot-binding.ts`; `proposals-store.ts:856-888`).
3. **"The outbox that cannot break a ballot."** *Decoupling notifications so a failed email never fails a decision.* Post-commit enqueue, dedupe keys, lease/backoff, eligibility re-check (`notification-outbox.ts:22-70`).
4. **"Who is allowed to vote?"** *Five authorities, one eligibility predicate.* The five-authority table and follower-vs-member distinction (`governance-model.md:1-30`; `branch-participation.ts:601-700`).
5. **"Documentation as an engineering artifact."** *A repo that ships its own capability matrix and known-gaps register.* The status vocabulary and decision register (`docs/README.md:95-125`).

## 7. Commercial relationship

This is an **organisational**, not commercial, relationship. It is the public `Fusion-Party-Aus/Engage` repository (`git remote -v`), and the docs state that "Fusion authorises Engage to run participation and record outcomes" (`docs/product/ecosystem.md:28-38`) — an authorisation statement.

Authorship: 174 of 175 commits are by Ethan Cornwill, one by Codex; `.github/CODEOWNERS` routes every path to `@finneh4249`. There is no `LICENSE`, no `author`/`repository`/`funding`/`license` field in `package.json`, and no FUNDING file.

Nothing establishes **whether it was paid or involved related parties**. One document shows internal commissioning — RFC 0001 records "Engineering research pass commissioned by the maintainer" — but names no external client. Axion, an external client, contract or fee never appears. Cutover records name Ethan as operator and rollback owner and call Coolify deployment "owned by the separate Coolify agent" — operational roles, not payment (`engage-production-cutover-2026-11-08.md:3-14`). Any paying-client claim needs outside evidence.
