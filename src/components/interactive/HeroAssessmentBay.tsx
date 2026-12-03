import { useState } from 'react';

type TierKey = 'second-opinion' | 'discovery';

const TIERS: Record<
  TierKey,
  {
    price: string;
    name: string;
    turnaround: string;
    summary: string;
  }
> = {
  'second-opinion': {
    price: 'A$490',
    name: 'Second Opinion',
    turnaround: '3 working days',
    summary: 'Written review of one engineering decision from read-only access.',
  },
  discovery: {
    price: 'A$9,900',
    name: 'Platform Discovery',
    turnaround: '2 weeks from access',
    summary: 'System inventory, risk list, week-one update and costed brief.',
  },
};

function ArrowRightSvg({ className = 'h-3.5 w-3.5 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

export default function HeroAssessmentBay() {
  const [selected, setSelected] = useState<TierKey>('second-opinion');
  const current = TIERS[selected];

  return (
    <div className="border-y border-obsidian bg-orange px-4 py-4 text-obsidian md:border md:px-5 md:py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-[0.02em] text-obsidian">
            Fixed-fee discovery
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={selected === 'discovery'}
            aria-label="Toggle between A$490 Second Opinion and A$9,900 Platform Discovery"
            onClick={() =>
              setSelected((prev) => (prev === 'second-opinion' ? 'discovery' : 'second-opinion'))
            }
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[4px] px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk-raised"
          >
            <span className="inline-flex h-6 w-11 items-center rounded-full border border-obsidian bg-obsidian p-0.5 transition-colors">
              <span
                className={`h-4 w-4 rounded-full bg-chalk-raised transition-transform duration-200 ${
                  selected === 'discovery' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>

        <a
          href="/assess"
          className="inline-flex min-h-11 items-center font-mono text-[11px] font-semibold tracking-[0.02em] text-obsidian underline decoration-obsidian/60 underline-offset-4 transition-colors hover:decoration-obsidian"
        >
          Compare scope
        </a>
      </div>

      <div className="mt-1 grid gap-3 sm:grid-cols-12 sm:items-stretch">
        {(['second-opinion', 'discovery'] as const).map((key) => {
          const item = TIERS[key];
          const active = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              aria-pressed={active}
              className={`sm:col-span-4 flex flex-col items-start justify-between rounded-[4px] border bg-chalk-raised px-3.5 py-3 text-left transition-colors duration-150 ${
                active ? 'border-2 border-obsidian' : 'border-obsidian/45 hover:border-obsidian'
              }`}
            >
              <div className="flex w-full items-baseline justify-between gap-2">
                <span className="text-2xl font-extrabold tracking-[-0.03em] text-obsidian tabular">
                  {item.price}
                </span>
                <span
                  className={`h-2.5 w-2.5 rounded-full border ${
                    active ? 'border-obsidian bg-orange' : 'border-rule-strong bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <span className="mt-1 text-[14px] font-semibold text-obsidian">{item.name}</span>
              <span className="mt-0.5 font-mono text-[11px] text-ink-soft tabular">
                {item.turnaround}
              </span>
            </button>
          );
        })}

        <div className="sm:col-span-4 flex">
          <a
            href={`/contact?topic=${selected}`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[4px] bg-obsidian px-4 py-3 text-[14px] font-semibold text-chalk-raised transition-colors hover:bg-cobalt"
          >
            <span>Book assessment</span>
            <ArrowRightSvg />
          </a>
        </div>
      </div>

      <p className="mt-3 max-w-[62ch] border-t border-obsidian/20 pt-2.5 text-[13px] font-medium text-obsidian">
        <span className="font-mono text-[11px] font-semibold tracking-[0.02em]">{current.price}:</span>{' '}
        {current.summary} AUD excl. GST.
      </p>
    </div>
  );
}
