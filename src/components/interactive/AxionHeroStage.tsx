import { useEffect, useRef, useState } from 'react';
import { studioScenes } from '@/data/life-at-axion';

type HeroMode = 'equilibrium' | 'fde' | 'slopcheck';

const heroScene = studioScenes.heroNightShift;

export default function AxionHeroStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mediaLayerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<HeroMode>('equilibrium');

  useEffect(() => {
    const section = sectionRef.current;
    const mediaLayer = mediaLayerRef.current;
    if (!section || !mediaLayer) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (motionQuery.matches || !pointerQuery.matches) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    function applyShift() {
      rafId = 0;
      if (mediaLayer) {
        mediaLayer.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0) scale(1.02)`;
      }
    }

    function onMove(event: PointerEvent) {
      if (motionQuery.matches) return;
      const rect = section!.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetX = nx * -8;
      targetY = ny * -5;
      if (!rafId) rafId = window.requestAnimationFrame(applyShift);
    }

    function onLeave() {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(applyShift);
    }

    function onMotionChange() {
      if (motionQuery.matches && mediaLayer) {
        mediaLayer.style.transform = '';
      }
    }

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  const line1Dimmed = mode === 'slopcheck';
  const line2Dimmed = mode === 'fde';

  const modeAccentWash =
    mode === 'fde'
      ? 'bg-cobalt/15'
      : mode === 'slopcheck'
        ? 'bg-stage-vermilion/12'
        : 'bg-transparent';

  return (
    <section
      ref={sectionRef}
      className="studio-stage-lighting relative flex flex-col justify-between overflow-x-clip border-b border-stage-rule bg-stage text-stage-ink lg:min-h-[calc(100svh-4.5rem)]"
      aria-label="Axion Ventures commercial offerings"
    >
      {/* Desktop full-bleed Night Shift studio composition behind left obsidian scrim */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
        <div
          ref={mediaLayerRef}
          className="absolute inset-0 h-full w-full transition-transform duration-300 ease-out will-change-transform"
        >
          <picture className="block h-full w-full">
            <source
              type="image/webp"
              srcSet={heroScene.srcsetWebp}
              sizes="100vw"
            />
            <img
              src={heroScene.fallbackSrc}
              alt=""
              width={heroScene.width}
              height={heroScene.height}
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="block h-full w-full object-cover object-[78%_30%]"
            />
          </picture>
        </div>

        {/* Left text-protection scrim keeping hero copy at high contrast */}
        <div className="studio-vignette-left absolute inset-0" />

        {/* Subtle warm tungsten ambient lamp pulse on the right studio fixture */}
        <div
          className="studio-lamp-breathe absolute right-[-4%] top-[-6%] h-[60%] w-[36%] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245, 185, 99, 0.22) 0%, rgba(245, 185, 99, 0.04) 55%, transparent 72%)',
          }}
        />

        {/* Reactive architectural highlight when hovering/focusing customer journey gateways */}
        <div className={`absolute inset-0 transition-colors duration-300 ${modeAccentWash}`} />

        {/* Minimal corner datum hairlines connecting Night Shift imagery to Axion drafting grid */}
        <div className="absolute right-8 top-8 h-6 w-6 border-r border-t border-stage-ink/25" />
        <div className="absolute bottom-8 right-8 h-6 w-6 border-b border-r border-studio-lamp/40" />
      </div>

      {/* Primary Hero Content */}
      <div className="container-page relative z-10 flex flex-1 flex-col justify-center pb-10 pt-12 sm:pt-14 lg:pb-16 lg:pt-20">
        <div className="max-w-2xl lg:max-w-[38rem] xl:max-w-[42rem]">
          <h1 className="display-hero tracking-[-0.04em] text-stage-ink">
            <span
              className={`block transition-opacity duration-200 ${
                line1Dimmed ? 'opacity-45' : 'opacity-100'
              }`}
            >
              Build it right<span className={mode === 'fde' ? 'text-stage-cobalt' : ''}>.</span>
            </span>
            <span
              className={`block transition-opacity duration-200 ${
                line2Dimmed ? 'opacity-45' : 'opacity-100'
              }`}
            >
              Know if it is
              <span className={mode === 'slopcheck' ? 'text-stage-vermilion' : ''}>.</span>
            </span>
          </h1>

          <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-stage-ink/85 md:text-[19px]">
            Melbourne software engineering studio and independent code verification for founders and teams across Australia.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-stage-vermilion px-5 text-[14px] font-semibold text-stage transition-colors hover:bg-stage-ink"
            >
              <span>Start a conversation</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </a>
            <a
              href="/work"
              className="inline-flex h-11 items-center rounded-[4px] border border-stage-rule-strong bg-stage/70 px-5 text-[14px] font-semibold text-stage-ink transition-colors hover:border-stage-ink hover:bg-stage-surface"
            >
              Explore our work
            </a>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet full-bleed Night Shift visual melted into the obsidian stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[21/10] lg:hidden">
        <picture className="block h-full w-full">
          <source
            type="image/webp"
            srcSet="/images/life-at-axion/scenes/hero-night-shift-mobile-640w.webp 640w, /images/life-at-axion/scenes/hero-night-shift-mobile-960w.webp 960w"
            sizes="(max-width: 1023px) 100vw, 1px"
          />
          <img
            src="/images/life-at-axion/scenes/hero-night-shift-mobile-960w.jpg"
            alt={heroScene.alt}
            width={960}
            height={600}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="block h-full w-full object-cover object-center"
          />
        </picture>
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-stage via-stage/35 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Two Customer Journeys */}
      <div className="relative z-10 grid md:grid-cols-2">
        <a
          href="/services"
          onMouseEnter={() => setMode('fde')}
          onMouseLeave={() => setMode('equilibrium')}
          onFocus={() => setMode('fde')}
          onBlur={() => setMode('equilibrium')}
          className="group flex flex-col justify-between border-b border-stage-rule border-t-2 border-t-cobalt bg-engineering-surface/95 px-5 py-7 backdrop-blur-[2px] transition-colors hover:bg-engineering-surface-raised focus-visible:bg-engineering-surface-raised md:border-b-0 md:border-r md:px-8 md:py-8 lg:pl-[max(3rem,calc((100vw-90rem)/2+3rem))] lg:pr-10"
        >
          <div>
            <p className="flex items-center gap-2 font-mono text-[12px] text-stage-cobalt">
              <span className="inline-block h-2 w-2 shrink-0 bg-cobalt" aria-hidden="true" />
              <span>Engineering · Scoping, prototype rescue &amp; ongoing support</span>
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-bold tracking-[-0.025em] text-stage-ink transition-colors group-hover:text-stage-cobalt sm:text-2xl">
                On-call Software Engineering
              </h2>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4 shrink-0 text-stage-cobalt transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              >
                <path
                  d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </div>
            <p className="mt-2.5 max-w-[48ch] text-sm leading-relaxed text-engineering-muted">
              Senior engineers embedded alongside your team to decide what to build, rescue fragile
              AI-built prototypes, and keep live software dependable.
            </p>
          </div>
        </a>

        <a
          href="/assure"
          onMouseEnter={() => setMode('slopcheck')}
          onMouseLeave={() => setMode('equilibrium')}
          onFocus={() => setMode('slopcheck')}
          onBlur={() => setMode('equilibrium')}
          className="group flex flex-col justify-between border-t-2 border-t-stage-vermilion bg-assure-surface/95 px-5 py-7 backdrop-blur-[2px] transition-colors hover:bg-assure-surface-raised focus-visible:bg-assure-surface-raised md:px-8 md:py-8 lg:pl-10 lg:pr-[max(3rem,calc((100vw-90rem)/2+3rem))]"
        >
          <div>
            <p className="flex items-center gap-2 font-mono text-[12px] text-stage-vermilion">
              <span className="inline-block h-2 w-2 shrink-0 bg-stage-vermilion" aria-hidden="true" />
              <span>Verification · Code audits &amp; tender claim checks</span>
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-bold tracking-[-0.025em] text-stage-ink transition-colors group-hover:text-stage-vermilion sm:text-2xl">
                Axion Assure &amp; SlopCheck
              </h2>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4 shrink-0 text-stage-vermilion transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              >
                <path
                  d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </div>
            <p className="mt-2.5 max-w-[48ch] text-sm leading-relaxed text-assure-muted">
              Self-service SlopCheck code audits, Australian tender claim checks, and automated
              release checks before you ship or submit.
            </p>
          </div>
        </a>
      </div>
    </section>
  );
}
