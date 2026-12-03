import { useState } from 'react';

type NodeKey = 'engage' | 'signal' | 'nexus' | 'munchrun';

const NODES: Record<
  NodeKey,
  {
    name: string;
    status: string;
    live: boolean;
    href: string;
    stack: string;
    summary: string;
  }
> = {
  engage: {
    name: 'Fusion Engage',
    status: 'Production',
    live: true,
    href: '/work/fusion-engage',
    stack: 'Astro 7, TypeScript, MongoDB, Better Auth',
    summary: 'Versioned proposals, hash-bound ballots and policy registry in production.',
  },
  signal: {
    name: 'Fusion Signal',
    status: 'Deployed',
    live: true,
    href: '/work/fusion-signal',
    stack: 'Cloudflare Workers, Hono, D1, KV, Queues',
    summary: 'Source ingestion, three-signal verification gates and lane reconciliation.',
  },
  nexus: {
    name: 'Nexus Mutual',
    status: 'On hold',
    live: false,
    href: '/ventures/nexus',
    stack: 'Concept only · No financial products',
    summary: 'Household savings concept on hold pending capital and regulatory licensing.',
  },
  munchrun: {
    name: 'MunchRun',
    status: 'Paused',
    live: false,
    href: '/ventures/munchrun',
    stack: 'Concept paused · No delivery service',
    summary: 'Living-wage, zero-commission delivery concept paused pending unit economics.',
  },
};

const NODE_KEYS: NodeKey[] = ['engage', 'signal', 'nexus', 'munchrun'];

function ArrowRightSvg() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path
        d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

export default function HeroBlueprintSchematic() {
  const [active, setActive] = useState<NodeKey>('engage');
  const current = NODES[active];

  return (
    <div className="blueprint-grid-bg relative flex h-full flex-col justify-between border border-obsidian p-4 text-chalk-raised md:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-chalk-raised/25 pb-3">
        <span className="font-mono text-[11px] font-semibold tracking-[0.02em] text-chalk-raised">
          System Schematic
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-chalk-raised/90">
          <span className="h-1.5 w-1.5 rounded-full bg-cobalt-glow" aria-hidden="true" />
          Select node
        </span>
      </div>

      {/* Connected 4-row bus and node grid so every trace hits exact vertical centers */}
      <div className="relative my-4 flex items-stretch gap-0">
        <div className="hidden w-12 shrink-0 items-center justify-center sm:flex" aria-hidden="true">
          <div className="flex h-11 w-10 items-center justify-center border border-chalk-raised/50 bg-cobalt-deep/50 font-mono text-[11px] uppercase text-chalk-raised">
            BUS
          </div>
          <span className="h-px flex-1 bg-chalk-raised/45" />
        </div>

        <div className="flex flex-1 flex-col gap-2.5">
          {NODE_KEYS.map((key, index) => {
            const node = NODES[key];
            const isSelected = active === key;
            const isFirst = index === 0;
            const isLast = index === NODE_KEYS.length - 1;
            const traceColor = isSelected
              ? node.live
                ? 'bg-cobalt-glow'
                : 'bg-chalk-raised'
              : 'bg-chalk-raised/35';

            return (
              <div key={key} className="flex items-stretch">
                <div className="relative flex w-7 shrink-0 items-center sm:w-9" aria-hidden="true">
                  {!isFirst && (
                    <span className="absolute left-0 -top-1.5 bottom-1/2 w-px bg-chalk-raised/40" />
                  )}
                  {!isLast && (
                    <span className="absolute left-0 top-1/2 -bottom-1.5 w-px bg-chalk-raised/40" />
                  )}
                  <span
                    className={`relative z-10 -ml-[2.5px] h-1.5 w-1.5 rounded-full ${
                      isSelected ? 'bg-cobalt-glow' : 'bg-chalk-raised/70'
                    }`}
                  />
                  <span
                    className={`h-[1.5px] flex-1 transition-colors ${
                      node.live
                        ? traceColor
                        : 'border-t border-dashed border-chalk-raised/50 bg-transparent'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setActive(key)}
                  aria-pressed={isSelected}
                  className={`flex min-h-11 flex-1 items-center justify-between gap-3 rounded-[2px] px-3.5 py-2.5 text-left transition-colors duration-150 ${
                    node.live
                      ? isSelected
                        ? 'border-2 border-chalk-raised bg-cobalt-deep'
                        : 'border border-chalk-raised/55 bg-cobalt-deep/35 hover:border-chalk-raised'
                      : isSelected
                        ? 'border-2 border-dashed border-chalk-raised bg-cobalt-deep/55'
                        : 'border border-dashed border-chalk-raised/45 bg-transparent hover:border-chalk-raised/75'
                  }`}
                >
                  <span className="font-mono text-[12px] font-medium text-chalk-raised">
                    {node.name}: {node.status}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      node.live
                        ? 'bg-cobalt-glow'
                        : 'border border-chalk-raised/75 bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Flat readout separated by hairline rule */}
      <div className="border-t border-chalk-raised/30 pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-cobalt-glow">{current.stack}</span>
          <a
            href={current.href}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.02em] text-chalk-raised underline decoration-chalk-raised/50 underline-offset-4 hover:decoration-chalk-raised"
          >
            <span>Inspect</span>
            <ArrowRightSvg />
          </a>
        </div>
        <p className="mt-2 max-w-[54ch] text-[13px] leading-snug text-chalk-raised/95">
          {current.summary}
        </p>
      </div>
    </div>
  );
}
