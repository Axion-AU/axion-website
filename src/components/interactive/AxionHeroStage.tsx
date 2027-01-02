import { useEffect, useRef, useState } from 'react';
import { studioScenes } from '@/data/life-at-axion';

type HeroMode = 'equilibrium' | 'fde' | 'slopcheck';

const heroScene = studioScenes.heroNightShift;

export default function AxionHeroStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mediaLayerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<HeroMode>('equilibrium');
  const [isAutonomous, setIsAutonomous] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const mediaLayer = mediaLayerRef.current;
    if (!section || !mediaLayer) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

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
      if (motionQuery.matches || !pointerQuery.matches) return;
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

    // Autonomous mobile/touch choreography: gentle transitions without extra controls.
    const sequence: ReadonlyArray<{ mode: HeroMode; ms: number }> = [
      { mode: 'equilibrium', ms: 2600 },
      { mode: 'fde', ms: 3800 },
      { mode: 'equilibrium', ms: 1200 },
      { mode: 'slopcheck', ms: 3800 },
    ];
    let stepIndex = 0;
    let timerId = 0;
    let isInView = true;
    let hasFocus = false;

    function stopCycle(reset = false) {
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
      if (reset) {
        stepIndex = 0;
        setMode('equilibrium');
      }
    }

    function canRunAutonomous() {
      return (
        !motionQuery.matches &&
        !pointerQuery.matches &&
        isInView &&
        !hasFocus &&
        document.visibilityState !== 'hidden'
      );
    }

    function runStep() {
      if (!canRunAutonomous()) {
        timerId = 0;
        return;
      }
      const step = sequence[stepIndex];
      if (!step) return;
      setMode(step.mode);
      stepIndex = (stepIndex + 1) % sequence.length;
      timerId = window.setTimeout(runStep, step.ms);
    }

    function syncCycle() {
      const autoEligible = !motionQuery.matches && !pointerQuery.matches;
      setIsAutonomous(autoEligible);
      if (motionQuery.matches) {
        if (mediaLayer) mediaLayer.style.transform = '';
        stopCycle(true);
        return;
      }
      if (canRunAutonomous()) {
        if (!timerId) runStep();
      } else {
        stopCycle(false);
      }
    }

    function onFocusIn() {
      hasFocus = true;
      stopCycle(false);
    }

    function onFocusOut(event: FocusEvent) {
      if (section && event.relatedTarget instanceof Node && section.contains(event.relatedTarget)) {
        return;
      }
      hasFocus = false;
      syncCycle();
    }

    function onVisibilityChange() {
      syncCycle();
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isInView = Boolean(entry && entry.isIntersecting);
              syncCycle();
            },
            { threshold: 0.15 },
          )
        : null;

    if (observer) observer.observe(section);

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    section.addEventListener('focusin', onFocusIn);
    section.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', syncCycle);
    pointerQuery.addEventListener('change', syncCycle);

    syncCycle();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      stopCycle(false);
      if (observer) observer.disconnect();
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      section.removeEventListener('focusin', onFocusIn);
      section.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', syncCycle);
      pointerQuery.removeEventListener('change', syncCycle);
    };
  }, []);

  const line1Dimmed = mode === 'slopcheck';
  const line2Dimmed = mode === 'fde';
  const dimmedClass = isAutonomous ? 'opacity-80' : 'opacity-45';

  const modeWashStyle =
    mode === 'fde'
      ? {
          background:
            'linear-gradient(90deg, rgba(26, 75, 255, 0.22) 0%, rgba(26, 75, 255, 0.08) 45%, transparent 72%)',
        }
      : mode === 'slopcheck'
        ? {
            background:
              'linear-gradient(270deg, rgba(255, 90, 51, 0.2) 0%, rgba(255, 90, 51, 0.07) 45%, transparent 72%)',
          }
        : undefined;

  return (
    <section
      ref={sectionRef}
      className="studio-stage-lighting relative flex flex-col justify-between overflow-x-clip border-b border-stage-rule bg-stage text-stage-ink lg:min-h-[calc(100svh-4.5rem)]"
      aria-label="Axion Ventures commercial offerings"
    >
      {/* Desktop full-bleed centered studio composition: Ethan left, Stallard right */}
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
              className="block h-full w-full object-cover object-[center_42%]"
            />
          </picture>
        </div>

        {/* Center text-protection scrim keeping Ethan & Stallard clear on the flanks */}
        <div className="studio-vignette-center absolute inset-0" />

        {/* Directional flank wash pairing Ethan (Engineering cobalt) & Stallard (Assure vermilion) */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${
            mode === 'equilibrium' ? 'opacity-0' : 'opacity-100'
          }`}
          style={modeWashStyle}
        />

        {/* Minimal symmetric corner datum hairlines connecting studio imagery to Axion drafting grid */}
        <div className="absolute left-8 top-8 h-6 w-6 border-l border-t border-stage-ink/20" />
        <div className="absolute right-8 top-8 h-6 w-6 border-r border-t border-stage-ink/20" />
      </div>

      {/* Primary Hero Content */}
      <div className="container-page relative z-10 flex flex-1 flex-col justify-center pb-10 pt-12 sm:pt-14 lg:justify-start lg:pb-24 lg:pt-[clamp(3.5rem,9vh,5.75rem)]">
        <div className="max-w-2xl lg:mx-auto lg:max-w-[34rem] lg:text-center xl:max-w-[38rem]">
          <h1 className="display-hero text-stage-ink lg:!text-[clamp(2.85rem,4.7vw,4.5rem)]">
            <span
              className={`block transition-opacity duration-500 ${
                line1Dimmed ? dimmedClass : 'opacity-100'
              }`}
            >
              Build it right<span className={mode === 'fde' ? 'text-stage-cobalt' : ''}>.</span>
            </span>
            <span
              className={`block transition-opacity duration-500 ${
                line2Dimmed ? dimmedClass : 'opacity-100'
              }`}
            >
              Know if it is
              <span className={mode === 'slopcheck' ? 'text-stage-vermilion' : ''}>.</span>
            </span>
          </h1>

          <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-stage-ink/85 md:text-[19px] lg:mx-auto lg:max-w-[36ch]">
            Melbourne software engineering studio and independent code verification for founders and teams across Australia.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 lg:justify-center">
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
            alt="Ethan and Stallard reviewing software together at the Axion desk under warm lamp light, with city windows behind them."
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
          className={`group flex flex-col justify-between border-b border-stage-rule border-t-2 border-t-cobalt px-5 py-7 backdrop-blur-[2px] transition-colors duration-500 hover:bg-engineering-surface-raised focus-visible:bg-engineering-surface-raised md:border-b-0 md:border-r md:px-8 md:py-8 lg:pl-[max(3rem,calc((100vw-90rem)/2+3rem))] lg:pr-10 ${
            mode === 'fde' ? 'bg-engineering-surface-raised' : 'bg-engineering-surface/95'
          }`}
        >
          <div>
            <p className="flex items-center gap-2 font-mono text-[12px] text-stage-cobalt">
              <span className="inline-block h-2 w-2 shrink-0 bg-cobalt" aria-hidden="true" />
              <span>Engineering · Scoping, prototype rescue &amp; ongoing support</span>
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h2
                className={`text-xl font-semibold tracking-[-0.02em] transition-colors duration-500 group-hover:text-stage-cobalt sm:text-2xl ${
                  mode === 'fde' ? 'text-stage-cobalt' : 'text-stage-ink'
                }`}
              >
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
          className={`group flex flex-col justify-between border-t-2 border-t-stage-vermilion px-5 py-7 backdrop-blur-[2px] transition-colors duration-500 hover:bg-assure-surface-raised focus-visible:bg-assure-surface-raised md:px-8 md:py-8 lg:pl-10 lg:pr-[max(3rem,calc((100vw-90rem)/2+3rem))] ${
            mode === 'slopcheck' ? 'bg-assure-surface-raised' : 'bg-assure-surface/95'
          }`}
        >
          <div>
            <p className="flex items-center gap-2 font-mono text-[12px] text-stage-vermilion">
              <span className="inline-block h-2 w-2 shrink-0 bg-stage-vermilion" aria-hidden="true" />
              <span>Verification · Code audits &amp; tender claim checks</span>
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h2
                className={`text-xl font-semibold tracking-[-0.02em] transition-colors duration-500 group-hover:text-stage-vermilion sm:text-2xl ${
                  mode === 'slopcheck' ? 'text-stage-vermilion' : 'text-stage-ink'
                }`}
              >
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
