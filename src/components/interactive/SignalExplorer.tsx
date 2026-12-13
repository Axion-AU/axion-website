import { useState } from 'react';

const STAGES = [
  {
    index: '01',
    title: 'Ingest',
    tag: 'cron / 15 min',
    detail:
      'Walks configured feeds with a coprime stride so no feed starves on Cloudflare subrequest limits. Conditional 304 validators save only after every fetched item is consumed.',
  },
  {
    index: '02',
    title: 'Classify',
    tag: 'age + durability',
    detail:
      'Separates discovery from generation via Queues. Triages source age, deduplicates updates within a short window, and enforces per-feed daily shares.',
  },
  {
    index: '03',
    title: 'Generate',
    tag: '1 draft package · N deliveries',
    detail:
      'Produces one draft package (Take) with separate account and platform deliveries. Every generated item stays a draft until explicit approval is recorded.',
  },
  {
    index: '04',
    title: 'Verify',
    tag: '3-signal gate',
    detail:
      'Checks deterministic integrity rules (no prompt leakage, placeholders, or unbalanced delimiters) plus an independent verifier that never sees the generator verdict.',
  },
  {
    index: '05',
    title: 'Approve',
    tag: 'database invariant',
    detail:
      'Auto-approval is off by default. Even when enabled for low-risk items, any disagreement or verifier outage forces human review.',
  },
  {
    index: '06',
    title: 'Publish',
    tag: 'reconcile per lane',
    detail:
      'Claims one account-and-network lane conditionally in D1. Mastodon and Bluesky use idempotency keys; ambiguous Facebook timeouts quarantine for an operator.',
  },
];

export default function SignalExplorer() {
  const [selectedStage, setSelectedStage] = useState(3);
  const [genLowRisk, setGenLowRisk] = useState(true);
  const [keywordPass, setKeywordPass] = useState(true);
  const [verifierOk, setVerifierOk] = useState(false);

  const stage = STAGES[selectedStage]!;
  const allThreeAgree = genLowRisk && keywordPass && verifierOk;

  return (
    <div className="border border-obsidian bg-chalk-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian bg-obsidian px-5 py-3.5 text-chalk-raised">
        <span className="font-mono text-[11px] font-semibold tracking-[0.02em]">
          Signal Worker Pipeline
        </span>
        <span className="font-mono text-[11px] text-cobalt-glow">
          D1 ledger · KV cursors · Queues
        </span>
      </div>

      <div className="grid grid-cols-2 border-b border-rule sm:grid-cols-3 lg:grid-cols-6">
        {STAGES.map((item, idx) => {
          const active = idx === selectedStage;
          return (
            <button
              key={item.index}
              type="button"
              onClick={() => setSelectedStage(idx)}
              aria-pressed={active}
              className={`flex cursor-pointer flex-col items-start justify-between border-b border-r border-rule p-4 text-left transition-colors lg:border-b-0 lg:last:border-r-0 ${
                active ? 'bg-cobalt text-chalk-raised' : 'bg-chalk-raised text-obsidian hover:bg-chalk-ash'
              }`}
            >
              <span
                className={`font-mono text-[11px] font-semibold tabular ${
                  active ? 'text-chalk-raised/90' : 'text-orange-ink'
                }`}
              >
                {item.index}
              </span>
              <div className="mt-3">
                <p className="text-base font-bold tracking-[-0.02em]">{item.title}</p>
                <p
                  className={`mt-1 font-mono text-[11px] ${
                    active ? 'text-chalk-raised/85' : 'text-ink-soft'
                  }`}
                >
                  {item.tag}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-12 md:p-6">
        <div className="md:col-span-6">
          <p className="font-mono text-[11px] font-medium text-ink-soft">
            Stage {stage.index}: {stage.title}
          </p>
          <p className="mt-2 max-w-[58ch] text-[15px] leading-relaxed text-obsidian">
            {stage.detail}
          </p>
        </div>

        <div className="border-t border-rule pt-4 md:col-span-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <p className="font-mono text-[11px] font-semibold tracking-[0.02em] text-obsidian">
            3-signal verification gate (auto-approve off by default)
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGenLowRisk((v) => !v)}
              aria-pressed={genLowRisk}
              className={`cursor-pointer rounded-[4px] border px-3 py-2 font-mono text-[11px] font-medium transition-colors ${
                genLowRisk
                  ? 'border-obsidian bg-chalk text-obsidian'
                  : 'border-orange-ink bg-orange-wash text-obsidian'
              }`}
            >
              1. Generator risk: {genLowRisk ? 'Low' : 'Flagged'}
            </button>
            <button
              type="button"
              onClick={() => setKeywordPass((v) => !v)}
              aria-pressed={keywordPass}
              className={`cursor-pointer rounded-[4px] border px-3 py-2 font-mono text-[11px] font-medium transition-colors ${
                keywordPass
                  ? 'border-obsidian bg-chalk text-obsidian'
                  : 'border-orange-ink bg-orange-wash text-obsidian'
              }`}
            >
              2. Keyword backstop: {keywordPass ? 'Clear' : 'Hit'}
            </button>
            <button
              type="button"
              onClick={() => setVerifierOk((v) => !v)}
              aria-pressed={verifierOk}
              className={`cursor-pointer rounded-[4px] border px-3 py-2 font-mono text-[11px] font-medium transition-colors ${
                verifierOk
                  ? 'border-obsidian bg-chalk text-obsidian'
                  : 'border-orange-ink bg-orange-wash text-obsidian'
              }`}
            >
              3. Blind verifier: {verifierOk ? 'Concurs' : 'Escalate / Outage'}
            </button>
          </div>
          <p
            role="status"
            className={`mt-3 border px-3 py-2 font-mono text-[11px] text-obsidian ${
              allThreeAgree ? 'border-cobalt bg-cobalt-wash' : 'border-orange-ink bg-orange-wash'
            }`}
          >
            <span className={`font-semibold ${allThreeAgree ? 'text-cobalt' : 'text-orange-ink'}`}>
              {allThreeAgree ? 'ELIGIBLE:' : 'HELD FOR HUMAN REVIEW:'}
            </span>{' '}
            {allThreeAgree
              ? 'All 3 independent signals concur (still requires explicit auto-approve flag).'
              : 'Disagreement, keyword hit or verifier outage blocks release.'}
          </p>
        </div>
      </div>
    </div>
  );
}
