import { useState } from 'react';

type Stage = {
  index: string;
  title: string;
  tag: string;
  detail: string;
  invariant: string;
};

const STAGES: Stage[] = [
  {
    index: '01',
    title: 'Proposal',
    tag: 'rev 1 · sha:8a1c',
    detail: 'A verified member creates a proposal. Wording is versioned and hashed from the start.',
    invariant: 'An earlier revision is never edited in place.',
  },
  {
    index: '02',
    title: 'Amendment',
    tag: 'field diff + anchors',
    detail:
      'Amendments quote target paragraphs and surrounding anchors so conflicts are flagged for review.',
    invariant: 'Conflicting amendments require an officer to resolve precedence.',
  },
  {
    index: '03',
    title: 'Revision',
    tag: 'rev 2 · sha:4f2a',
    detail:
      'An accepted amendment produces a new immutable revision recording its parent hash and full audit history.',
    invariant: 'Stale amendments against superseded revisions are flagged.',
  },
  {
    index: '04',
    title: 'Ballot',
    tag: 'bound to rev 2',
    detail:
      'An officer opens a ballot bound strictly to one revision hash (4f2a). Eligible members vote approve, abstain or reject.',
    invariant: 'Once any vote exists, substantive wording edits are refused on the server.',
  },
  {
    index: '05',
    title: 'Policy',
    tag: 'ratified registry',
    detail:
      'Certified ballot results feed separate ratification and public policy publication steps with ETag and OpenAPI endpoints.',
    invariant: 'Discussion, ballot, decision and published policy remain four separate records.',
  },
];

export default function EngageExplorer() {
  const [stageIndex, setStageIndex] = useState(3);
  const [voteCast, setVoteCast] = useState(true);
  const [editAttempted, setEditAttempted] = useState(false);

  const stage = STAGES[stageIndex]!;

  return (
    <div className="border border-obsidian bg-chalk-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian bg-obsidian px-5 py-3.5 text-chalk-raised">
        <span className="font-mono text-[11px] font-semibold tracking-[0.02em]">
          Engage Decision Path
        </span>
        <span className="font-mono text-[11px] text-cobalt-glow">
          Click a stage to inspect invariants
        </span>
      </div>

      <div className="grid border-b border-rule md:grid-cols-5">
        {STAGES.map((item, idx) => {
          const active = idx === stageIndex;
          return (
            <button
              key={item.index}
              type="button"
              onClick={() => {
                setStageIndex(idx);
                setEditAttempted(false);
              }}
              aria-pressed={active}
              className={`flex cursor-pointer flex-col items-start justify-between border-b border-rule p-4 text-left transition-colors md:border-b-0 md:border-r md:last:border-r-0 ${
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
              <div className="mt-4">
                <p className="text-lg font-bold tracking-[-0.02em]">{item.title}</p>
                <p
                  className={`mt-1 font-mono text-[11px] ${
                    active ? 'text-chalk-raised/90' : 'text-ink-soft'
                  }`}
                >
                  {item.tag}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-12 md:items-center md:p-6">
        <div className="md:col-span-7">
          <p className="font-mono text-[11px] font-medium text-ink-soft">
            Stage {stage.index} · {stage.tag}
          </p>
          <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-obsidian">
            {stage.detail}
          </p>
          <p className="mt-3 border-t border-rule pt-3 font-mono text-[12px] text-ink-mid">
            Invariant: {stage.invariant}
          </p>
        </div>

        <div className="border-t border-rule pt-4 md:col-span-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <p className="font-mono text-[11px] font-semibold tracking-[0.02em] text-obsidian">
            Test hash-lock enforcement
          </p>
          <p className="mt-1.5 text-[13px] text-ink-mid">
            Simulate editing proposal wording while a ballot on{' '}
            <code className="font-mono text-xs">rev 2 (4f2a)</code> is open.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setVoteCast((v) => !v);
                setEditAttempted(false);
              }}
              className="cursor-pointer rounded-[4px] border border-obsidian bg-chalk px-3 py-2 font-mono text-[11px] font-medium text-obsidian transition-colors hover:bg-chalk-ash"
            >
              Votes recorded: {voteCast ? 'Yes (1+)' : 'None (0)'}
            </button>
            <button
              type="button"
              onClick={() => setEditAttempted(true)}
              className="cursor-pointer rounded-[4px] bg-obsidian px-3 py-2 font-mono text-[11px] font-medium text-chalk-raised transition-colors hover:bg-cobalt"
            >
              Attempt wording edit
            </button>
          </div>
          {editAttempted && (
            <p
              role="status"
              className={`mt-3 border px-3 py-2 font-mono text-[11px] text-obsidian ${
                voteCast ? 'border-orange-ink bg-orange-wash' : 'border-cobalt bg-cobalt-wash'
              }`}
            >
              <span className={`font-semibold ${voteCast ? 'text-orange-ink' : 'text-cobalt'}`}>
                {voteCast ? '409 REFUSED:' : 'ALLOWED (0 votes):'}
              </span>{' '}
              {voteCast
                ? 'Ballot bound to rev 2 (4f2a) has recorded votes. Edit blocked.'
                : 'Binding cleared and regenerated for rev 3.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
