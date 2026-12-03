import { useState } from 'react';

type ComparisonRow = {
  axis: string;
  defaultMarket: string;
  proposedModel: string;
};

export default function VentureModelToggle({
  name,
  rows,
  statusNote,
}: {
  name: string;
  rows: ComparisonRow[];
  statusNote: string;
}) {
  const [mode, setMode] = useState<'proposed' | 'market'>('proposed');

  return (
    <div className="my-8 border border-obsidian bg-chalk-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian bg-chalk-ash px-5 py-3.5">
        <span className="font-mono text-[11px] font-semibold tracking-[0.02em] text-obsidian">
          Economic model comparison · Concept only (not live)
        </span>
        <div className="inline-flex rounded-[4px] border border-obsidian bg-chalk-raised p-0.5">
          <button
            type="button"
            onClick={() => setMode('proposed')}
            aria-pressed={mode === 'proposed'}
            className={`rounded-[2px] px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
              mode === 'proposed' ? 'bg-cobalt text-chalk-raised' : 'text-obsidian hover:bg-chalk-ash'
            }`}
          >
            {name} model
          </button>
          <button
            type="button"
            onClick={() => setMode('market')}
            aria-pressed={mode === 'market'}
            className={`rounded-[2px] px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
              mode === 'market' ? 'bg-obsidian text-chalk-raised' : 'text-obsidian hover:bg-chalk-ash'
            }`}
          >
            Market default
          </button>
        </div>
      </div>

      <div className="divide-y divide-rule">
        {rows.map((row) => (
          <div key={row.axis} className="grid gap-3 px-5 py-4 md:grid-cols-12 md:items-baseline">
            <div className="font-mono text-[11px] font-semibold tracking-[0.02em] text-ink-soft md:col-span-4">
              {row.axis}
            </div>
            <div className="text-[15px] leading-relaxed text-obsidian md:col-span-8">
              {mode === 'proposed' ? row.proposedModel : row.defaultMarket}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-rule bg-chalk px-5 py-3 font-mono text-[11px] text-ink-soft">
        Status disclosure: {statusNote}
      </div>
    </div>
  );
}
