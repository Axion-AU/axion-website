# Fusion Signal — research dossier

Inspected 18 Nov 2026 at working tree `635d754` (2026-11-09). Docs mostly describe `main` at `953a27b` (2026-10-03) (`README.md`, "Repository baseline"). Package version 0.9.0 (`package.json`).

> Editorial note: section 7 is evidence about ownership, not public copy. Decision D11 settles how Fusion work is presented: describe the problem, the software, the engineering and the outcome. Do not carry relationship or payment analysis into case-study or marketing copy.

## 1. What it is

Fusion Signal is "Fusion Party's internal content operating system" that "watches sources, generates and reviews Takes, publishes through configured accounts, and learns from outcomes"; **Meat Grinder** is its generation subsystem (`README.md`; `PRODUCT.md`). It serves volunteer operators, editors, state/campaign operators and policy contributors (`PRODUCT.md`, "Users"), and is "not a public campaign surface". Its loop is Sense → Plan → Create → Review → Publish → Learn.

## 2. Verified facts

| Claim | Evidence | Status |
|---|---|---|
| One Worker owns HTTP, cron and the queue consumer | `src/worker-entry.js`; `docs/ARCHITECTURE.md` "Component boundaries" | implemented |
| Hono API; 102 route declarations measured | `src/worker-router.js` | implemented |
| Cloudflare Access JWT on every request unless `MOCK`/dev | `src/auth.js`; `docs/API.md` | implemented |
| D1 is the delivery ledger; KV remains for legacy JSON and fallbacks | `wrangler.toml`; `src/store.js`; migration `0035` | implemented |
| Four crons; minute trigger is a wake-up for slots | `wrangler.toml` `[triggers]`; `runScheduled` | implemented |
| Watcher polls a strided feed chunk and enqueues stories | `src/worker-router.js` ~1601–1647; `feed-pipeline.js` | implemented |
| Queue consumer handles one story per invocation, checkpointing stages | `wrangler.toml`; `processWatcherQueue` | implemented |
| Jev provides bounded classification, not prose | `src/llm/jev.js`; `scheduler-config.js` | implemented |
| Meat Grinder generates with structured output, scoring, grounding | `src/engine.js`; `docs/ARCHITECTURE.md` steps 6–7 | implemented |
| Shortlist/Review are `generated` rows split by `claimed_by` | `CONTEXT.md`; `docs/ARCHITECTURE.md` lifecycle | implemented |
| Triggers require approval, write-once generated text, terminal `posted` | `migrations/0001_init.sql` | implemented |
| News auto-approval needs self-report, keyword backstop, blind verifier | `src/auto-approve.js`; ADR 0005 | implemented, default off |
| Deterministic integrity gate before approval/publish, no model call | `src/publication-integrity.js`; `docs/PUBLICATION_INTEGRITY.md` | implemented |
| Scheduler claims only when the account/network lane is free | `scheduler.js` guarded `UPDATE … NOT EXISTS` | implemented |
| Mastodon uses `Idempotency-Key`; Bluesky a stable TID; Facebook none | `adapters.js`; `docs/OPERATIONS.md` outage recovery | implemented |
| Publishers: Mastodon, Bluesky, Facebook Pages (text/link + one image) | `README.md`; `facebook.js`; migration `0034` | implemented |
| Graphics use Browser Run, 39 templates, 8-minute daily budget | `auto-graphic.js`; `card-config.js` (measured 39); `docs/HORIZON_GRAPHICS.md` | implemented, optional binding |
| Mentions keep tables/adapters/manual UI; auto polling retired | `worker-router.js` comment; `scheduler/mentions.js` | partial |
| Events: manual/ICS `campaign_events`, milestone top-up | `docs/ARCHITECTURE.md`; migration `0009` | implemented, legacy limits |
| Learning: metric buckets, rewards, bandits, reviewed proposals | `docs/ARCHITECTURE.md`; `reward.js`; `feedback.js` | implemented |
| Monitoring: Agents SDK Durable Object, 24h samples | `worker-entry.js`; `monitoring/src/monitoring.js` | implemented; production unverified |
| Cost controls: inventory buffers, grind caps, usage ledger | `intake-budget.js`; `scheduler-config.js`; `llm/usage-ledger.js` | implemented; no dollar cap |
| Checks: 147 test files, docs check, bundle check, dry-run | `package.json`; `README.md` | implemented |

## 3. Engineering story

**Feed fairness under a subrequest ceiling.** Polling every feed in one invocation would exhaust Workers' request allowance. The cron takes a 12-feed chunk and walks the catalogue with a stride coprime to its length so "every feed is still visited exactly once per cycle" while each tick samples across it (`worker-router.js`). Discovery was split from generation: the poller fetches and enqueues; each story is ground in its own invocation, checkpointing stages and requeueing stale jobs. The motivating failure is recorded in `intake-budget.js`: ~7,000 ground rows in 30 days against ~430 that posted, one source at 29.5% of intake, the top three at 55.5%. The fix adds a per-feed daily share (default 3), demotes the daily total to telemetry, and rotates feeds by clock slot.

**Durability and dedup without transactions.** Conditional GETs return 304, so feed validators are saved only after every fetched item is consumed; if admission stops mid-feed, validators are withheld because "a 304 on the next visit would hide the unseen tail forever" (`feed-pipeline.js`). Dedup combines seen IDs with Jaccard title similarity at 0.5 inside a deliberately short 6-hour window, so a later development is not suppressed (`dedup-gate.js`). Source age is triaged: over 36h is classified for durability, over 14 days is passed over (`feed-pipeline.js`; `docs/ARCHITECTURE.md` step 3).

**Approval invariants in D1.** A trigger blocks `scheduled`/`posted` without a recorded approver, but `system:*` satisfies it, so this is an approval-record invariant, not human-only (`0001_init.sql`; `docs/DATABASE.md` "Guarantees and their limits"). Auto-approval adds a guarded single `UPDATE` that checks every row still matches the reviewed snapshot — batch, account, text, risk, claim, freshness, caps — so contention falls back to review (`auto-approve.js`; `docs/ARCHITECTURE.md` step 8). Review/queue reads later moved batch IDs into one JSON relation because D1 allows 100 bound parameters per statement; the test database now enforces that ceiling (`docs/OPERATIONS.md` "Too many SQL variables").

**Lane claiming and the honesty of "exactly once".** A claim is a conditional `UPDATE` that succeeds only if no sibling is already `scheduled` in the same account/network lane; the row is reloaded and live constraints rechecked before the platform call (`scheduler.js`). Failures revert to approved, but a stranded row blocks the lane. Facebook is excluded from automatic stale-reservation recovery and quarantined as `dismissed` with an operator warning, because a timeout leaves the remote outcome unknown (`scheduler.js`; `docs/OPERATIONS.md` "Facebook delivery recovery"). Mastodon's key is the delivery ID; Bluesky hashes a stable key into a valid 63-bit TID (`adapters.js`). Docs call this retry protection, not an exactly-once guarantee (`docs/ARCHITECTURE.md`).

**A verifier that cannot see the verdict it checks.** ADR 0005 assumes a model grading its own work can simply label it low risk. The independent verifier sees source, policy evidence and finished copy, is "never shown the generator's own verdict", and is told to hunt for escalation reasons. Low-risk approval requires generator low-risk, empty vectors, a keyword scan and verifier agreement on traceable claims; a narrow medium path exists under scarcity rules, and any disagreement or outage escalates (`auto-approve.js`; ADR 0005). Numeric grounding is deterministic and applies to every grind.

**A linter for model artefacts.** The integrity gate checks persisted copy for assistant preambles, prompt leakage, placeholders, truncation, unbalanced delimiters, duplicate thread parts and platform limits, with no inference, rewrite or override (`publication-integrity.js`). Failures return the Take to Review, write JSON diagnostics and return HTTP 409. Documented codes cover assistant responses, leakage, placeholders, malformed/truncated copy and thread limits.

**Cost and learning control.** Inventory targets (`generation_buffer` 2.5, `attempt_buffer` 1.5, News review reserve 4), per-feed/day caps and three policy grinds per half-hour tick bound generation (`scheduler-config.js`; `content-planner.js`). Spend is recorded per call and Take (`usage-ledger.js`). Style-rule learning requires human approval; prompt feedback is applied with dropout and sampled findings so the corpus does not collapse onto its current best (`feedback.js`; `learned-guidance.js`).

## 4. Scale (measured)

- Source: 124 `.js` files, 27,246 lines (`find` + `wc -l`).
- Dashboard: 55 `.js` files, 12,039 lines, 5 HTML pages under `public/`.
- Tests: 147 `test/*.test.js` files, 23,284 lines (`ls | wc -l`).
- Migrations: 43 SQL files, 1,141 lines; 36 application tables (unique `CREATE TABLE`, excluding four `facebook_backup_*`) via `grep -ho "CREATE TABLE…" migrations/*.sql`.
- 102 routes; 39 graphics templates; 46 feeds in checked-in `feeds.json`; 720 commits, mostly one human author (532) plus assistant/bot identities.

Git history is not deployment evidence (`docs/DEPLOYMENT.md`).

## 5. What a case study must not claim

- **Not production-verified.** Docs describe "source behaviour, not a verified production deployment"; Cloudflare build settings, schema and quotas are external (`docs/ARCHITECTURE.md`; `docs/DEPLOYMENT.md`).
- **Not exactly-once.** D1 and platforms cannot commit together; crashes strand `scheduled` rows; Bluesky threads can partially publish.
- **Not "human approval only".** `system:*` actors satisfy the trigger, and automation can be enabled (`docs/DATABASE.md`).
- **Auto-approval is not proven on.** Code default is `false` (`scheduler-config.js`); live config is unknown.
- **Mentions are not an active automated pipeline.** Polling/triage retired; tables, adapters and manual UI remain.
- **Metrics are aggregate and partial.** Some views count rows or batches rather than unique Takes or completed deliveries; Growth/mentions use base credentials (`docs/OPERATIONS.md`).
- **Cost is measured, not capped in dollars.** There is a ledger and indirect budgets, not a spend limit.
- **Docs lag code.** `feeds_per_tick` is documented as 5 but defaults to 12; `docs/ARCHITECTURE.md` says there is no Queue while `wrangler.toml` and the router use one.
- **Gates constrain, not prove truth.** Integrity and grounding are mechanical checks (`docs/PUBLICATION_INTEGRITY.md`).

## 6. Suggested angles

1. **"The machine that won't trust its own model."** Self-report + keyword backstop + blind verifier + deterministic copy gate. Evidence: ADR 0005; `auto-approve.js`; `publication-integrity.js`.
2. **"Fairness on a 50-subrequest budget."** Strided rotation, per-feed shares, discovery/generation separation and a Queue. Evidence: router cron block; `intake-budget.js` (~7,000 vs ~430); `feed-pipeline.js`.
3. **"Exactly-once is a story; reconciliation is the work."** Lane claims, platform keys, Facebook quarantine, "Recover outage". Evidence: `scheduler.js`; `adapters.js`; `docs/OPERATIONS.md`.
4. **"Putting invariants in the database."** Triggers, snapshot-guarded updates, the 100-parameter ceiling. Evidence: `0001_init.sql`; `auto-approve.js`; `docs/OPERATIONS.md`.
5. **"A learning loop with an escape hatch."** Bandits and prompt feedback that preserve exploration and require human rule approval. Evidence: `reward.js`; `learned-guidance.js`.

## 7. Commercial relationship

The repository establishes ownership and purpose only: it sits under GitHub organisation `Fusion-Party-Aus` (`git remote -v`) and calls itself Fusion Party's internal system (`README.md`). It contains no licence, contract, invoice or payment record, and no document states who commissioned, funded or was paid to build it. Commit metadata records contributors (Ethan Cornwill 532, "Claude" 79, "Brian" 55, "mofosyne" 42, a Jules bot 8), which establishes authorship, not payment. Related-party involvement beyond Fusion Party's branding and policy material is not established here. Attribute it as "built for Fusion Party"; do not imply a client engagement, fee or commissioning.
