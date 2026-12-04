import { useState } from 'react';

type SituationKey = 'decision' | 'platform' | 'build';

const SITUATIONS: Record<
  SituationKey,
  {
    label: string;
    recommendation: string;
    price: string;
    timeframe: string;
    topic: string;
    reason: string;
    outputs: string[];
  }
> = {
  decision: {
    label: 'Evaluating one technical choice or vendor quote',
    recommendation: 'Second opinion',
    price: 'A$490',
    timeframe: 'Three working days from read-only access',
    topic: 'second-opinion',
    reason:
      'Suited to one concrete question (architecture direction, a vendor proposal, or a build-versus-buy decision) when you want a plain-English engineering view quickly.',
    outputs: [
      'One-page written engineering assessment by email',
      'Concrete trade-offs against your constraints',
      'Written recommendation without sales lock-in',
    ],
  },
  platform: {
    label: 'Auditing an existing platform before rebuilding or funding',
    recommendation: 'Platform discovery',
    price: 'A$9,900',
    timeframe: 'Two weeks from access (with week-1 update)',
    topic: 'discovery',
    reason:
      'Suited when an existing system is slow, fragile, duplicated, or stalled and you need an honest inventory and costed brief before committing engineering budget.',
    outputs: [
      'Plain-English inventory of systems, duplication and access',
      'Prioritised risk and effort register plus closing walkthrough',
      'Portable costed brief you can take to any build partner',
    ],
  },
  build: {
    label: 'Scope is already clear and ready for milestone delivery',
    recommendation: 'Scoped engineering engagement',
    price: 'Milestone quote',
    timeframe: 'Typically 6 to 20 weeks in agreed stages',
    topic: 'client',
    reason:
      'When requirements are settled, we skip unnecessary discovery and quote delivery in milestones with working software and full ownership in your name.',
    outputs: [
      'Written scope, price and delivery date per milestone',
      'Working software, tests and operational runbooks',
      'All code, infrastructure and accounts in your name',
    ],
  },
};

export default function AssessmentAdvisor() {
  const [situation, setSituation] = useState<SituationKey>('decision');
  const rec = SITUATIONS[situation];

  return (
    <div className="border border-obsidian bg-chalk-raised">
      <div className="border-b border-obsidian bg-orange px-5 py-3.5 text-obsidian">
        <span className="font-mono text-[11px] font-semibold tracking-[0.02em]">
          Scope matcher · Pick your situation
        </span>
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-12 md:p-6">
        <div className="flex flex-col gap-2.5 md:col-span-5">
          {(['decision', 'platform', 'build'] as const).map((key) => {
            const item = SITUATIONS[key];
            const active = situation === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSituation(key)}
                aria-pressed={active}
                className={`rounded-[4px] border px-4 py-3.5 text-left transition-colors ${
                  active
                    ? 'border-obsidian bg-obsidian text-chalk-raised'
                    : 'border-rule-strong bg-chalk text-obsidian hover:border-obsidian'
                }`}
              >
                <span className="block text-[14px] font-semibold">{item.label}</span>
                <span
                  className={`mt-1 block font-mono text-[11px] tabular ${
                    active ? 'text-orange' : 'text-ink-soft'
                  }`}
                >
                  {item.recommendation} · {item.price}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col justify-between border-t border-rule pt-5 md:col-span-7 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-3">
              <h3 className="text-2xl font-bold tracking-[-0.02em] text-obsidian">
                {rec.recommendation}
              </h3>
              <span className="font-sans text-2xl font-extrabold text-orange-ink tabular">
                {rec.price}
              </span>
            </div>
            <p className="mt-2 font-mono text-[11px] text-ink-soft">{rec.timeframe}</p>
            <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-ink-mid">
              {rec.reason}
            </p>
            <ul className="mt-4 space-y-2 border-t border-rule pt-4">
              {rec.outputs.map((out) => (
                <li key={out} className="flex items-start gap-2.5 text-sm text-obsidian">
                  <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 bg-cobalt" aria-hidden="true" />
                  <span>{out}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
            <span className="font-mono text-[11px] text-ink-soft">AUD excl. GST</span>
            <a
              href={`/contact?topic=${rec.topic}`}
              className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-obsidian px-5 text-[14px] font-semibold text-chalk-raised transition-colors hover:bg-cobalt"
            >
              Enquire about {rec.recommendation.toLowerCase()}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
