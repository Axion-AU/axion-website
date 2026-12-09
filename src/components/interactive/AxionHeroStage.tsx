import { useEffect, useRef, useState } from 'react';

type HeroMode = 'equilibrium' | 'fde' | 'slopcheck';

interface LatticeNode {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  driftX: number;
  driftY: number;
  phase: number;
  col: number;
  row: number;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function AxionHeroStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<HeroMode>('equilibrium');
  const modeRef = useRef<HeroMode>('equilibrium');

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let step = 56;
    let offsetX = 0;
    let offsetY = 0;
    let nodes: LatticeNode[] = [];

    const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
    let rafId = 0;
    let isVisible = true;
    let scanProgress = 0.56;
    let fdeBlend = 0;
    let slopBlend = 0;
    let time = 0;
    let lastTs = performance.now();

    function buildLattice() {
      step = width < 640 ? 44 : 56;
      cols = Math.max(7, Math.ceil(width / step) + 1);
      rows = Math.max(7, Math.ceil(height / step) + 1);
      offsetX = (width - (cols - 1) * step) * 0.5;
      offsetY = (height - (rows - 1) * step) * 0.5;

      const next: LatticeNode[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * step;
          const by = offsetY + r * step;
          const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
          const frac = seed - Math.floor(seed);
          const seed2 = Math.cos(c * 39.346 + r * 11.135) * 24634.6345;
          const frac2 = seed2 - Math.floor(seed2);

          next.push({
            bx,
            by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            driftX: (frac - 0.5) * step * 0.72,
            driftY: (frac2 - 0.5) * step * 0.72,
            phase: frac * Math.PI * 2,
            col: c,
            row: r,
          });
        }
      }
      nodes = next;
    }

    function resize() {
      const rect = section!.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      buildLattice();
      drawFrame(0);
    }

    function textZoneAttenuation(nx: number, ny: number): number {
      if (width < 768) {
        // Keep headline area readable while leaving top-right/bottom lattice crisp
        const dx = clamp((nx - width * 0.1) / (width * 0.8), 0, 1);
        const dy = clamp((ny - height * 0.14) / (height * 0.34), 0, 1);
        return lerp(0.24, 0.78, Math.max(dx * 0.75, dy));
      }
      const xStart = width * 0.04;
      const xEnd = width * 0.52;
      const yBottom = height * 0.68;
      if (ny > yBottom) {
        return 0.45;
      }
      const xT = clamp((nx - xStart) / (xEnd - xStart), 0, 1);
      const smoothX = xT * xT * (3 - 2 * xT);
      return lerp(0.14, 1, smoothX);
    }

    function drawArchitecturalAssembly(
      cx: number,
      cy: number,
      unit: number,
      att: number,
      eqAlpha: number,
    ) {
      const px = pointer.active ? pointer.nx * 14 : 0;
      const py = pointer.active ? pointer.ny * 14 : 0;
      const rot = reducedMotion ? 0 : Math.sin(time * 0.35) * 0.018;

      ctx!.save();
      ctx!.translate(cx + px * 0.65, cy + py * 0.65);

      // Outer structural boundary frame
      const outer = unit * 1.48;
      ctx!.strokeStyle =
        slopBlend > 0.25
          ? `rgba(255, 90, 51, ${(0.34 * att).toFixed(3)})`
          : fdeBlend > 0.25
            ? `rgba(94, 135, 255, ${(0.48 * att).toFixed(3)})`
            : `rgba(244, 244, 240, ${(0.18 * eqAlpha * att).toFixed(3)})`;
      ctx!.lineWidth = 1;
      ctx!.strokeRect(-outer, -outer, outer * 2, outer * 2);

      // Corner registration ticks
      const tick = 10;
      ctx!.strokeStyle =
        slopBlend > 0.25
          ? `rgba(255, 90, 51, ${(0.82 * att).toFixed(3)})`
          : `rgba(94, 135, 255, ${(0.72 * att).toFixed(3)})`;
      const corners = [
        [-outer, -outer, 1, 1],
        [outer, -outer, -1, 1],
        [-outer, outer, 1, -1],
        [outer, outer, -1, -1],
      ] as const;
      for (const [x, y, sx, sy] of corners) {
        ctx!.beginPath();
        ctx!.moveTo(x, y + sy * tick);
        ctx!.lineTo(x, y);
        ctx!.lineTo(x + sx * tick, y);
        ctx!.stroke();
      }

      // Precision reference circle (structural tolerance ring)
      ctx!.strokeStyle =
        fdeBlend > 0.25
          ? `rgba(94, 135, 255, ${(0.36 * att).toFixed(3)})`
          : `rgba(244, 244, 240, ${(0.13 * att).toFixed(3)})`;
      ctx!.beginPath();
      ctx!.arc(0, 0, unit * 1.12, 0, Math.PI * 2);
      ctx!.stroke();

      // Interlocking Axion rotated datum geometry
      ctx!.save();
      ctx!.rotate(rot);
      const mid = unit * 0.86;
      ctx!.strokeStyle =
        slopBlend > 0.25
          ? `rgba(244, 244, 240, ${(0.32 * att).toFixed(3)})`
          : fdeBlend > 0.25
            ? `rgba(94, 135, 255, ${(0.78 * att).toFixed(3)})`
            : `rgba(244, 244, 240, ${(0.34 * att).toFixed(3)})`;
      ctx!.lineWidth = 1.25;
      ctx!.strokeRect(-mid, -mid, mid * 2, mid * 2);

      // Twin diagonal shear vectors (mirroring the Axion mark geometry)
      ctx!.strokeStyle =
        fdeBlend > 0.25
          ? `rgba(94, 135, 255, ${(0.72 * att).toFixed(3)})`
          : `rgba(244, 244, 240, ${(0.24 * att).toFixed(3)})`;
      ctx!.beginPath();
      ctx!.moveTo(-mid * 0.14, -mid);
      ctx!.lineTo(mid, mid * 0.14);
      ctx!.moveTo(-mid, -mid * 0.14);
      ctx!.lineTo(mid * 0.14, mid);
      ctx!.stroke();

      // Solid structural quadrants (subtle translucent architectural planes)
      ctx!.fillStyle =
        fdeBlend > 0.25
          ? `rgba(94, 135, 255, ${(0.16 * att).toFixed(3)})`
          : `rgba(244, 244, 240, ${(0.055 * att).toFixed(3)})`;
      ctx!.fillRect(-mid, -mid, mid * 0.86, mid * 0.86);
      ctx!.fillRect(mid * 0.14, mid * 0.14, mid * 0.86, mid * 0.86);

      // Core Axion Vermilion nucleus square (shifts slightly if SlopCheck detects drift)
      const coreShift =
        slopBlend > 0.15 && !reducedMotion
          ? Math.sin(time * 4.5) * 3.5 * slopBlend
          : 0;
      const core = unit * 0.24;
      ctx!.fillStyle =
        fdeBlend > 0.45
          ? `rgba(94, 135, 255, ${(0.9 * att).toFixed(3)})`
          : `rgba(255, 90, 51, ${(0.92 * att).toFixed(3)})`;
      ctx!.fillRect(-core + coreShift, -core - coreShift * 0.5, core * 2, core * 2);
      ctx!.strokeStyle = `rgba(11, 13, 16, 0.9)`;
      ctx!.lineWidth = 1.5;
      ctx!.strokeRect(-core + coreShift, -core - coreShift * 0.5, core * 2, core * 2);
      ctx!.restore();

      // Cardinal axis extensions
      ctx!.strokeStyle = `rgba(94, 135, 255, ${(0.22 * att).toFixed(3)})`;
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(-outer * 1.25, 0);
      ctx!.lineTo(-mid, 0);
      ctx!.moveTo(mid, 0);
      ctx!.lineTo(outer * 1.25, 0);
      ctx!.moveTo(0, -outer * 1.25);
      ctx!.lineTo(0, -mid);
      ctx!.moveTo(0, mid);
      ctx!.lineTo(0, outer * 1.25);
      ctx!.stroke();

      ctx!.restore();
    }

    function drawFrame(dt: number) {
      const currentMode = modeRef.current;
      const targetFde = currentMode === 'fde' ? 1 : 0;
      const targetSlop = currentMode === 'slopcheck' ? 1 : 0;

      if (reducedMotion) {
        fdeBlend = targetFde;
        slopBlend = targetSlop;
        scanProgress = 0.64;
      } else {
        const blendRate = 1 - Math.exp(-dt * 8.5);
        fdeBlend = lerp(fdeBlend, targetFde, blendRate);
        slopBlend = lerp(slopBlend, targetSlop, blendRate);
        time += dt;
        scanProgress = (scanProgress + dt * (0.16 + slopBlend * 0.14)) % 1.25;
      }

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);

      const scanX = (scanProgress - 0.1) * width;
      const pulseX = (((time * 0.11) % 1.25) - 0.12) * width;

      // Update node positions
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        let tx = n.bx;
        let ty = n.by;

        if (!reducedMotion) {
          const wave = Math.sin(n.col * 0.42 - time * 1.0 + n.row * 0.28);
          tx += wave * 1.6 * (1 - fdeBlend * 0.8);
          ty += Math.cos(n.row * 0.42 - time * 0.8 + n.col * 0.22) * 1.6 * (1 - fdeBlend * 0.8);
        }

        // SlopCheck drift ahead of beam; snapped alignment behind beam
        if (slopBlend > 0.01) {
          const distFromScan = n.bx - scanX;
          const verified = clamp(1 - (distFromScan + 28) / 56, 0, 1);
          const unverified = 1 - verified;
          const jitter = reducedMotion
            ? 0
            : Math.sin(time * 4.2 + n.phase) * 4.2 * unverified;
          tx += (n.driftX * unverified + jitter) * slopBlend;
          ty += (n.driftY * unverified + jitter * 0.7) * slopBlend;
        }

        // Pointer responsiveness
        if (pointer.active) {
          const dx = pointer.x - n.bx;
          const dy = pointer.y - n.by;
          const dist = Math.hypot(dx, dy);
          const radius = 220;
          if (dist < radius && dist > 1) {
            const falloff = (1 - dist / radius) ** 2;
            const pull = fdeBlend > 0.3 ? 18 : -16;
            tx += (dx / dist) * pull * falloff;
            ty += (dy / dist) * pull * falloff;
          }
        }

        if (reducedMotion) {
          n.x = tx;
          n.y = ty;
        } else {
          const spring = 0.16;
          const damping = 0.76;
          n.vx = (n.vx + (tx - n.x) * spring) * damping;
          n.vy = (n.vy + (ty - n.y) * spring) * damping;
          n.x += n.vx;
          n.y += n.vy;
        }
      }

      // Draw structural grid spans
      ctx!.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const n = nodes[idx]!;
          const att = textZoneAttenuation(n.bx, n.by);
          if (att < 0.05) continue;

          // Horizontal span
          if (c < cols - 1) {
            const right = nodes[idx + 1]!;
            const strain =
              (Math.abs(n.x - n.bx) + Math.abs(right.x - right.bx)) / (step * 0.45);
            const aheadOfScan = slopBlend > 0.15 && n.bx > scanX + 8;

            let stroke = `rgba(244, 244, 240, ${(0.11 * att).toFixed(3)})`;
            if (fdeBlend > 0.08 && (r % 2 === 0 || c % 2 === 0)) {
              const alpha = (0.11 + fdeBlend * 0.38) * att;
              stroke = `rgba(94, 135, 255, ${alpha.toFixed(3)})`;
            } else if (aheadOfScan && strain > 0.2) {
              const alpha = clamp(0.28 + strain * 0.35, 0, 0.78) * slopBlend * att;
              stroke = `rgba(255, 90, 51, ${alpha.toFixed(3)})`;
            } else if (slopBlend > 0.08 && n.bx <= scanX) {
              const alpha = (0.11 + slopBlend * 0.2) * att;
              stroke = `rgba(244, 244, 240, ${alpha.toFixed(3)})`;
            } else if (!reducedMotion) {
              const pulseDist = Math.abs(n.bx - pulseX);
              if (pulseDist < 120) {
                const pAlpha = (1 - pulseDist / 120) * 0.22 * att;
                stroke = `rgba(94, 135, 255, ${(0.11 * att + pAlpha).toFixed(3)})`;
              }
            }

            ctx!.strokeStyle = stroke;
            ctx!.beginPath();
            ctx!.moveTo(n.x, n.y);
            ctx!.lineTo(right.x, right.y);
            ctx!.stroke();
          }

          // Vertical span
          if (r < rows - 1) {
            const down = nodes[idx + cols]!;
            let stroke = `rgba(244, 244, 240, ${(0.11 * att).toFixed(3)})`;
            if (fdeBlend > 0.08 && (c % 2 === 0 || r % 2 === 0)) {
              const alpha = (0.11 + fdeBlend * 0.34) * att;
              stroke = `rgba(94, 135, 255, ${alpha.toFixed(3)})`;
            }
            ctx!.strokeStyle = stroke;
            ctx!.beginPath();
            ctx!.moveTo(n.x, n.y);
            ctx!.lineTo(down.x, down.y);
            ctx!.stroke();
          }

          // Structural diagonal bracing in FDE mode
          if (fdeBlend > 0.08 && c < cols - 1 && r < rows - 1 && (c + r) % 3 === 0) {
            const diag = nodes[idx + cols + 1]!;
            ctx!.strokeStyle = `rgba(94, 135, 255, ${(fdeBlend * 0.32 * att).toFixed(3)})`;
            ctx!.beginPath();
            ctx!.moveTo(n.x, n.y);
            ctx!.lineTo(diag.x, diag.y);
            ctx!.stroke();
          }
        }
      }

      // Draw focal geometric architectural assembly on the right stage (desktop) or top-right (mobile)
      if (width >= 768) {
        const focalX = width * 0.74;
        const focalY = height * 0.36;
        const unit = clamp(Math.min(width * 0.125, height * 0.2), 76, 140);
        drawArchitecturalAssembly(focalX, focalY, unit, 1, 1);
      } else {
        drawArchitecturalAssembly(width * 0.82, 54, 28, 0.72, 0.95);
      }

      // Draw vertex markers & SlopCheck scan locks
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        const att = textZoneAttenuation(n.bx, n.by);
        if (att < 0.08) continue;

        const isMajor = n.col % 2 === 0 && n.row % 2 === 0;
        const nearScan = slopBlend > 0.1 && Math.abs(n.bx - scanX) < 38;

        if (nearScan) {
          const lockAlpha = (1 - Math.abs(n.bx - scanX) / 38) * slopBlend * att;
          ctx!.strokeStyle = `rgba(255, 90, 51, ${clamp(lockAlpha * 1.3, 0, 1).toFixed(3)})`;
          ctx!.strokeRect(n.x - 5, n.y - 5, 10, 10);
        } else if (isMajor) {
          const nodeAlpha = (0.28 + fdeBlend * 0.38) * att;
          ctx!.fillStyle =
            fdeBlend > 0.2
              ? `rgba(94, 135, 255, ${nodeAlpha.toFixed(3)})`
              : `rgba(244, 244, 240, ${nodeAlpha.toFixed(3)})`;
          ctx!.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
        }
      }

      // Draw SlopCheck vertical diagnostic scan beam when active
      if (slopBlend > 0.04 && scanX > 0 && scanX < width) {
        const beamAtt = width < 768 ? 0.65 : 0.95;
        ctx!.strokeStyle = `rgba(255, 90, 51, ${(0.88 * slopBlend * beamAtt).toFixed(3)})`;
        ctx!.lineWidth = 2;
        ctx!.beginPath();
        ctx!.moveTo(scanX, 0);
        ctx!.lineTo(scanX, height);
        ctx!.stroke();
        ctx!.lineWidth = 1;
      }
    }

    function tick(now: number) {
      if (!isVisible || reducedMotion) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (reducedMotion) {
        drawFrame(0);
        return;
      }
      if (!rafId && isVisible) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(section);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(section);

    function handlePointerMove(e: PointerEvent) {
      const rect = section!.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.nx = (pointer.x / Math.max(1, width) - 0.5) * 2;
      pointer.ny = (pointer.y / Math.max(1, height) - 0.5) * 2;
      pointer.active = true;
      if (reducedMotion) drawFrame(0);
    }

    function handlePointerLeave() {
      pointer.active = false;
      pointer.nx = 0;
      pointer.ny = 0;
      if (reducedMotion) drawFrame(0);
    }

    function handleMotionChange(e: MediaQueryListEvent) {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        drawFrame(0);
      } else {
        startLoop();
      }
    }

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave);
    motionQuery.addEventListener('change', handleMotionChange);

    resize();
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const line1Dimmed = mode === 'slopcheck';
  const line2Dimmed = mode === 'fde';

  return (
    <section
      ref={sectionRef}
      className="stage-grid-bg relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-stage-rule bg-stage text-stage-ink md:min-h-[calc(100svh-4.5rem)]"
      aria-label="Axion Ventures commercial offerings"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Primary Hero Statement */}
      <div className="container-page relative z-10 flex flex-1 flex-col justify-center pb-10 pt-24 md:pb-14 md:pt-20">
        <div className="max-w-3xl">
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
          <p className="mt-7 max-w-[42ch] text-[17px] leading-relaxed text-stage-muted md:text-[19px]">
            Engineering partnership and software assessment from Melbourne.
          </p>
        </div>
      </div>

      {/* Two Customer Journeys */}
      <div className="relative z-10 border-t border-stage-rule bg-stage/92 backdrop-blur-[2px]">
        <div className="container-page grid md:grid-cols-2">
          <a
            href="/services"
            onMouseEnter={() => setMode('fde')}
            onMouseLeave={() => setMode('equilibrium')}
            onFocus={() => setMode('fde')}
            onBlur={() => setMode('equilibrium')}
            className="group flex flex-col justify-between border-b border-stage-rule py-7 transition-colors hover:bg-stage-surface/80 focus-visible:bg-stage-surface md:border-b-0 md:border-r md:py-9 md:pr-10"
          >
            <div>
              <p className="font-mono text-[12px] text-stage-muted">
                Need help building, improving or maintaining software?
              </p>
              <div className="mt-3 flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-bold tracking-[-0.025em] text-stage-ink transition-colors group-hover:text-stage-cobalt sm:text-2xl">
                  On-call Forward Deployed Engineering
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
              <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-stage-muted">
                An engineering partner that learns your organisation, helps decide what to build
                and delivers as required.
              </p>
            </div>
          </a>

          <a
            href="/slopcheck"
            onMouseEnter={() => setMode('slopcheck')}
            onMouseLeave={() => setMode('equilibrium')}
            onFocus={() => setMode('slopcheck')}
            onBlur={() => setMode('equilibrium')}
            className="group flex flex-col justify-between py-7 transition-colors hover:bg-stage-surface/80 focus-visible:bg-stage-surface md:py-9 md:pl-10"
          >
            <div>
              <p className="font-mono text-[12px] text-stage-muted">
                Need to know whether your existing software is any good?
              </p>
              <div className="mt-3 flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-bold tracking-[-0.025em] text-stage-ink transition-colors group-hover:text-stage-vermilion sm:text-2xl">
                  SlopCheck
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
              <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-stage-muted">
                Free in-browser assessment across engineering, design, copy and simplicity—with an
                optional A$79 full-tree report.
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
