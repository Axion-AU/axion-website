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

const MODE_OPTIONS: ReadonlyArray<{
  id: HeroMode;
  code: string;
  label: string;
}> = [
  { id: 'equilibrium', code: '00', label: 'Equilibrium' },
  { id: 'fde', code: '01', label: 'Engineering' },
  { id: 'slopcheck', code: '02', label: 'Diagnostic' },
];

export default function AxionHeroStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pinnedMode, setPinnedMode] = useState<HeroMode>('equilibrium');
  const [hoverMode, setHoverMode] = useState<HeroMode | null>(null);
  const activeMode: HeroMode = hoverMode ?? pinnedMode;
  const modeRef = useRef<HeroMode>('equilibrium');
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = activeMode;
    redrawRef.current?.();
  }, [activeMode]);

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
    let scanProgress = 0.58;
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
            driftX: (frac - 0.5) * step * 0.82,
            driftY: (frac2 - 0.5) * step * 0.82,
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
        const dx = clamp((nx - width * 0.08) / (width * 0.82), 0, 1);
        const dy = clamp((ny - height * 0.12) / (height * 0.36), 0, 1);
        return lerp(0.2, 0.85, Math.max(dx * 0.72, dy));
      }
      const xStart = width * 0.04;
      const xEnd = width * 0.5;
      const yBottom = height * 0.68;
      if (ny > yBottom) {
        return 0.42;
      }
      const xT = clamp((nx - xStart) / (xEnd - xStart), 0, 1);
      const smoothX = xT * xT * (3 - 2 * xT);
      return lerp(0.12, 1, smoothX);
    }

    function drawArchitecturalAssembly(
      cx: number,
      cy: number,
      unit: number,
      att: number,
      scanX: number,
    ) {
      const px = pointer.active ? pointer.nx * 14 : 0;
      const py = pointer.active ? pointer.ny * 14 : 0;
      const eqWeight = clamp(1 - fdeBlend - slopBlend, 0, 1);
      const rot = reducedMotion
        ? 0
        : Math.sin(time * 0.4) * 0.022 * eqWeight + Math.sin(time * 2.1) * 0.008 * slopBlend;

      const centerX = cx + px * 0.65;
      const centerY = cy + py * 0.65;
      const assemblyVerified = slopBlend < 0.05 || centerX <= scanX;

      ctx!.save();
      ctx!.translate(centerX, centerY);

      // 1. Outer square datum frame (mirrors Axion square mark)
      const outer = unit * (1.46 + fdeBlend * 0.06);
      ctx!.strokeStyle =
        slopBlend > 0.25 && !assemblyVerified
          ? `rgba(255, 90, 51, ${(0.42 * att).toFixed(3)})`
          : fdeBlend > 0.25
            ? `rgba(94, 135, 255, ${(0.56 * att).toFixed(3)})`
            : `rgba(244, 244, 240, ${(0.22 * att).toFixed(3)})`;
      ctx!.lineWidth = 1;
      ctx!.strokeRect(-outer, -outer, outer * 2, outer * 2);

      // Bold bottom-right structural L-bracket directly referencing the Axion mark
      const bracketArm = outer * 0.92;
      const bracketThickness = clamp(unit * 0.095, 4, 10);
      ctx!.fillStyle =
        slopBlend > 0.35 && !assemblyVerified
          ? `rgba(255, 90, 51, ${(0.88 * att).toFixed(3)})`
          : `rgba(94, 135, 255, ${((0.68 + fdeBlend * 0.28) * att).toFixed(3)})`;
      ctx!.fillRect(outer - bracketArm, outer - bracketThickness, bracketArm, bracketThickness);
      ctx!.fillRect(outer - bracketThickness, outer - bracketArm, bracketThickness, bracketArm);

      // Precision registration ticks on the remaining corners
      const tick = clamp(unit * 0.14, 8, 16);
      ctx!.strokeStyle =
        slopBlend > 0.25
          ? `rgba(255, 90, 51, ${(0.84 * att).toFixed(3)})`
          : `rgba(94, 135, 255, ${(0.82 * att).toFixed(3)})`;
      ctx!.lineWidth = 1.5;
      const corners = [
        [-outer, -outer, 1, 1],
        [outer, -outer, -1, 1],
        [-outer, outer, 1, -1],
      ] as const;
      for (const [x, y, sx, sy] of corners) {
        ctx!.beginPath();
        ctx!.moveTo(x, y + sy * tick);
        ctx!.lineTo(x, y);
        ctx!.lineTo(x + sx * tick, y);
        ctx!.stroke();
      }

      // 2. Concentric structural tolerance ring with cardinal & 45-deg calibration marks
      const ringR = unit * 1.12;
      ctx!.lineWidth = 1;
      ctx!.strokeStyle =
        fdeBlend > 0.25
          ? `rgba(94, 135, 255, ${(0.44 * att).toFixed(3)})`
          : slopBlend > 0.25 && !assemblyVerified
            ? `rgba(255, 90, 51, ${(0.34 * att).toFixed(3)})`
            : `rgba(244, 244, 240, ${(0.16 * att).toFixed(3)})`;
      ctx!.beginPath();
      if (slopBlend > 0.2 && !assemblyVerified) {
        ctx!.setLineDash([6, 6]);
      }
      ctx!.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.setLineDash([]);

      // Ring degree ticks (8 radial stations)
      for (let k = 0; k < 8; k++) {
        const angle = (k * Math.PI) / 4 + rot * 0.5;
        const innerR = ringR - (k % 2 === 0 ? 7 : 4);
        const outerR = ringR + (k % 2 === 0 ? 7 : 4);
        ctx!.strokeStyle =
          fdeBlend > 0.25 && k % 2 === 0
            ? `rgba(94, 135, 255, ${(0.72 * att).toFixed(3)})`
            : `rgba(244, 244, 240, ${(0.24 * att).toFixed(3)})`;
        ctx!.beginPath();
        ctx!.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
        ctx!.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
        ctx!.stroke();
      }

      // 3. Inner blueprint square & italic-A geometric truss (derived from Axion wordmark/glyph)
      ctx!.save();
      ctx!.rotate(rot);
      const mid = unit * 0.88;

      ctx!.strokeStyle =
        fdeBlend > 0.25
          ? `rgba(94, 135, 255, ${(0.82 * att).toFixed(3)})`
          : slopBlend > 0.25 && !assemblyVerified
            ? `rgba(255, 90, 51, ${(0.56 * att).toFixed(3)})`
            : `rgba(244, 244, 240, ${(0.36 * att).toFixed(3)})`;
      ctx!.lineWidth = 1.25;
      ctx!.strokeRect(-mid, -mid, mid * 2, mid * 2);

      // Translucent architectural planes (subtle depth without clutter)
      ctx!.fillStyle =
        fdeBlend > 0.25
          ? `rgba(94, 135, 255, ${(0.14 * att).toFixed(3)})`
          : `rgba(244, 244, 240, ${(0.045 * att).toFixed(3)})`;
      ctx!.fillRect(-mid, -mid, mid * 0.72, mid * 0.72);
      ctx!.fillRect(mid * 0.28, mid * 0.28, mid * 0.72, mid * 0.72);

      // Italic-A primary blueprint coordinates (slanted right like the serif italic A)
      const apexX = unit * 0.16;
      const apexY = -unit * 0.6;
      const leftFootX = -unit * 0.46;
      const leftFootY = unit * 0.56;
      const rightFootX = unit * 0.34;
      const rightFootY = unit * 0.56;
      const crossT = 0.62;
      const crossY = lerp(apexY, leftFootY, crossT);
      const crossLeftX = lerp(apexX, leftFootX, crossT);
      const crossRightX = lerp(apexX, rightFootX, crossT);

      // In SlopCheck mode ahead of beam, draw ghosted unverified drift struts
      if (slopBlend > 0.12 && !assemblyVerified) {
        const ghostShift = reducedMotion ? 8 : Math.sin(time * 5.2) * 5 + 5;
        ctx!.strokeStyle = `rgba(255, 90, 51, ${(0.55 * slopBlend * att).toFixed(3)})`;
        ctx!.lineWidth = 1.25;
        ctx!.beginPath();
        ctx!.moveTo(leftFootX - ghostShift, leftFootY);
        ctx!.lineTo(apexX + ghostShift * 0.5, apexY - ghostShift * 0.4);
        ctx!.lineTo(rightFootX + ghostShift * 0.6, rightFootY);
        ctx!.moveTo(crossLeftX - ghostShift * 0.5, crossY + ghostShift * 0.2);
        ctx!.lineTo(crossRightX + ghostShift * 0.4, crossY + ghostShift * 0.2);
        ctx!.stroke();
      }

      // Primary italic-A structural truss
      ctx!.strokeStyle =
        fdeBlend > 0.25
          ? `rgba(244, 244, 240, ${(0.95 * att).toFixed(3)})`
          : slopBlend > 0.25 && assemblyVerified
            ? `rgba(244, 244, 240, ${(0.9 * att).toFixed(3)})`
            : `rgba(244, 244, 240, ${(0.64 * att).toFixed(3)})`;
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      // Left slanted stem + serif foot
      ctx!.moveTo(leftFootX - unit * 0.1, leftFootY);
      ctx!.lineTo(leftFootX + unit * 0.1, leftFootY);
      ctx!.moveTo(leftFootX, leftFootY);
      ctx!.lineTo(apexX, apexY);
      // Right vertical-slanted stem + serif foot
      ctx!.lineTo(rightFootX, rightFootY);
      ctx!.moveTo(rightFootX - unit * 0.11, rightFootY);
      ctx!.lineTo(rightFootX + unit * 0.11, rightFootY);
      // Crossbar
      ctx!.moveTo(crossLeftX, crossY);
      ctx!.lineTo(crossRightX, crossY);
      ctx!.stroke();

      // FDE load-bearing secondary triangulation inside the A-truss
      if (fdeBlend > 0.08) {
        ctx!.strokeStyle = `rgba(94, 135, 255, ${(0.72 * fdeBlend * att).toFixed(3)})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(-mid, -mid);
        ctx!.lineTo(apexX, apexY);
        ctx!.moveTo(mid, -mid);
        ctx!.lineTo(apexX, apexY);
        ctx!.moveTo(-mid, mid);
        ctx!.lineTo(leftFootX, leftFootY);
        ctx!.moveTo(mid, mid);
        ctx!.lineTo(rightFootX, rightFootY);
        ctx!.moveTo(apexX, apexY);
        ctx!.lineTo((crossLeftX + crossRightX) * 0.5, crossY);
        ctx!.stroke();
      }

      // Structural vertex joints on the italic-A datum
      const joints: ReadonlyArray<[number, number]> = [
        [apexX, apexY],
        [leftFootX, leftFootY],
        [rightFootX, rightFootY],
        [crossLeftX, crossY],
        [crossRightX, crossY],
      ];
      for (const [jx, jy] of joints) {
        ctx!.fillStyle =
          fdeBlend > 0.35
            ? `rgba(94, 135, 255, ${(0.95 * att).toFixed(3)})`
            : slopBlend > 0.35 && !assemblyVerified
              ? `rgba(255, 90, 51, ${(0.95 * att).toFixed(3)})`
              : `rgba(244, 244, 240, ${(0.82 * att).toFixed(3)})`;
        ctx!.fillRect(jx - 2.5, jy - 2.5, 5, 5);
      }

      // Vermilion / Cobalt datum nucleus at crossbar intersection
      const nucleusX = lerp(crossLeftX, crossRightX, 0.5);
      const nucleusY = crossY;
      const coreShift =
        slopBlend > 0.15 && !assemblyVerified && !reducedMotion
          ? Math.sin(time * 4.5) * 3.5 * slopBlend
          : 0;
      const core = clamp(unit * 0.09, 5, 11);
      ctx!.fillStyle =
        fdeBlend > 0.45
          ? `rgba(94, 135, 255, ${(0.95 * att).toFixed(3)})`
          : `rgba(255, 90, 51, ${(0.95 * att).toFixed(3)})`;
      ctx!.fillRect(
        nucleusX - core + coreShift,
        nucleusY - core - coreShift * 0.4,
        core * 2,
        core * 2,
      );
      ctx!.strokeStyle = 'rgba(11, 13, 16, 0.9)';
      ctx!.lineWidth = 1.5;
      ctx!.strokeRect(
        nucleusX - core + coreShift,
        nucleusY - core - coreShift * 0.4,
        core * 2,
        core * 2,
      );
      ctx!.restore();

      // 4. Cardinal axis registration extensions
      ctx!.strokeStyle =
        fdeBlend > 0.25
          ? `rgba(94, 135, 255, ${(0.52 * att).toFixed(3)})`
          : `rgba(94, 135, 255, ${(0.26 * att).toFixed(3)})`;
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(-outer * 1.24, 0);
      ctx!.lineTo(-mid, 0);
      ctx!.moveTo(mid, 0);
      ctx!.lineTo(outer * 1.24, 0);
      ctx!.moveTo(0, -outer * 1.24);
      ctx!.lineTo(0, -mid);
      ctx!.moveTo(0, mid);
      ctx!.lineTo(0, outer * 1.24);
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
        scanProgress = 0.58;
      } else {
        const blendRate = 1 - Math.exp(-dt * 8.5);
        fdeBlend = lerp(fdeBlend, targetFde, blendRate);
        slopBlend = lerp(slopBlend, targetSlop, blendRate);
        time += dt;
        scanProgress = (scanProgress + dt * (0.15 + slopBlend * 0.16)) % 1.24;
      }

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);

      const scanX = (scanProgress - 0.1) * width;
      const pulseX = (((time * 0.11) % 1.25) - 0.12) * width;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        let tx = n.bx;
        let ty = n.by;

        if (!reducedMotion) {
          const wave = Math.sin(n.col * 0.42 - time * 1.0 + n.row * 0.28);
          tx += wave * 1.6 * (1 - fdeBlend * 0.85);
          ty += Math.cos(n.row * 0.42 - time * 0.8 + n.col * 0.22) * 1.6 * (1 - fdeBlend * 0.85);
        }

        // SlopCheck: visible drift ahead of diagnostic scan beam; crisp snap behind beam
        if (slopBlend > 0.01) {
          const distFromScan = n.bx - scanX;
          const verified = clamp(1 - (distFromScan + 24) / 48, 0, 1);
          const unverified = 1 - verified;
          const jitter = reducedMotion
            ? 0
            : Math.sin(time * 4.4 + n.phase) * 4.4 * unverified;
          tx += (n.driftX * unverified + jitter) * slopBlend;
          ty += (n.driftY * unverified + jitter * 0.72) * slopBlend;
        }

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

      // Structural lattice spans
      ctx!.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const n = nodes[idx]!;
          const att = textZoneAttenuation(n.bx, n.by);
          if (att < 0.05) continue;

          if (c < cols - 1) {
            const right = nodes[idx + 1]!;
            const strain =
              (Math.abs(n.x - n.bx) + Math.abs(right.x - right.bx)) / (step * 0.42);
            const aheadOfScan = slopBlend > 0.15 && n.bx > scanX + 6;

            let stroke = `rgba(244, 244, 240, ${(0.11 * att).toFixed(3)})`;
            if (fdeBlend > 0.08 && (r % 2 === 0 || c % 2 === 0)) {
              const alpha = (0.12 + fdeBlend * 0.42) * att;
              stroke = `rgba(94, 135, 255, ${alpha.toFixed(3)})`;
            } else if (aheadOfScan && strain > 0.16) {
              const alpha = clamp(0.32 + strain * 0.38, 0, 0.85) * slopBlend * att;
              stroke = `rgba(255, 90, 51, ${alpha.toFixed(3)})`;
            } else if (slopBlend > 0.08 && n.bx <= scanX) {
              const alpha = (0.14 + slopBlend * 0.24) * att;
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

          if (r < rows - 1) {
            const down = nodes[idx + cols]!;
            const aheadOfScan = slopBlend > 0.15 && n.bx > scanX + 6;
            let stroke = `rgba(244, 244, 240, ${(0.11 * att).toFixed(3)})`;
            if (fdeBlend > 0.08 && (c % 2 === 0 || r % 2 === 0)) {
              const alpha = (0.12 + fdeBlend * 0.38) * att;
              stroke = `rgba(94, 135, 255, ${alpha.toFixed(3)})`;
            } else if (aheadOfScan) {
              const alpha = (0.18 + slopBlend * 0.22) * att;
              stroke = `rgba(255, 90, 51, ${alpha.toFixed(3)})`;
            }
            ctx!.strokeStyle = stroke;
            ctx!.beginPath();
            ctx!.moveTo(n.x, n.y);
            ctx!.lineTo(down.x, down.y);
            ctx!.stroke();
          }

          // FDE load-bearing diagonal trusses
          if (fdeBlend > 0.08 && c < cols - 1 && r < rows - 1 && (c + r) % 2 === 0) {
            const diag = nodes[idx + cols + 1]!;
            ctx!.strokeStyle = `rgba(94, 135, 255, ${(fdeBlend * 0.34 * att).toFixed(3)})`;
            ctx!.beginPath();
            ctx!.moveTo(n.x, n.y);
            ctx!.lineTo(diag.x, diag.y);
            ctx!.stroke();
          }
        }
      }

      // Draw centerpiece Axion architectural assembly
      if (width >= 768) {
        const focalX = width * 0.74;
        const focalY = height * 0.37;
        const unit = clamp(Math.min(width * 0.13, height * 0.21), 80, 148);
        drawArchitecturalAssembly(focalX, focalY, unit, 1, scanX);
      } else {
        drawArchitecturalAssembly(width * 0.83, 46, 23, 0.75, scanX);
      }

      // Draw vertex markers & SlopCheck fault reticles
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        const att = textZoneAttenuation(n.bx, n.by);
        if (att < 0.08) continue;

        const isMajor = n.col % 2 === 0 && n.row % 2 === 0;
        const nearScan = slopBlend > 0.1 && Math.abs(n.bx - scanX) < 42;
        const unverifiedMajor =
          slopBlend > 0.2 && n.bx > scanX + 18 && n.col % 3 === 0 && n.row % 3 === 0;

        if (nearScan) {
          const lockAlpha = (1 - Math.abs(n.bx - scanX) / 42) * slopBlend * att;
          ctx!.strokeStyle = `rgba(255, 90, 51, ${clamp(lockAlpha * 1.4, 0, 1).toFixed(3)})`;
          ctx!.strokeRect(n.x - 5, n.y - 5, 10, 10);
        } else if (unverifiedMajor) {
          ctx!.strokeStyle = `rgba(255, 90, 51, ${(0.58 * slopBlend * att).toFixed(3)})`;
          ctx!.beginPath();
          ctx!.moveTo(n.x - 4, n.y - 4);
          ctx!.lineTo(n.x + 4, n.y + 4);
          ctx!.moveTo(n.x + 4, n.y - 4);
          ctx!.lineTo(n.x - 4, n.y + 4);
          ctx!.stroke();
        } else if (isMajor) {
          const nodeAlpha = (0.3 + fdeBlend * 0.44) * att;
          ctx!.fillStyle =
            fdeBlend > 0.2
              ? `rgba(94, 135, 255, ${nodeAlpha.toFixed(3)})`
              : `rgba(244, 244, 240, ${nodeAlpha.toFixed(3)})`;
          const size = fdeBlend > 0.35 ? 4 : 3;
          ctx!.fillRect(n.x - size * 0.5, n.y - size * 0.5, size, size);
        }
      }

      // SlopCheck diagnostic scanline + subtle trailing wash
      if (slopBlend > 0.04 && scanX > 0 && scanX < width) {
        const beamAtt = width < 768 ? 0.72 : 0.95;
        const wash = ctx!.createLinearGradient(scanX - 96, 0, scanX, 0);
        wash.addColorStop(0, 'rgba(255, 90, 51, 0)');
        wash.addColorStop(1, `rgba(255, 90, 51, ${(0.12 * slopBlend * beamAtt).toFixed(3)})`);
        ctx!.fillStyle = wash;
        ctx!.fillRect(Math.max(0, scanX - 96), 0, Math.min(96, scanX), height);

        ctx!.strokeStyle = `rgba(255, 90, 51, ${(0.92 * slopBlend * beamAtt).toFixed(3)})`;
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

    redrawRef.current = () => {
      if (reducedMotion || !rafId) {
        drawFrame(0);
      }
    };

    resize();
    startLoop();

    return () => {
      redrawRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const line1Dimmed = activeMode === 'slopcheck';
  const line2Dimmed = activeMode === 'fde';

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
      <div className="container-page relative z-10 flex flex-1 flex-col justify-center pb-8 pt-28 md:pb-12 md:pt-20">
        <div className="max-w-3xl">
          <h1 className="display-hero tracking-[-0.04em] text-stage-ink">
            <span
              className={`block transition-opacity duration-200 ${
                line1Dimmed ? 'opacity-45' : 'opacity-100'
              }`}
            >
              Build it right<span className={activeMode === 'fde' ? 'text-stage-cobalt' : ''}>.</span>
            </span>
            <span
              className={`block transition-opacity duration-200 ${
                line2Dimmed ? 'opacity-45' : 'opacity-100'
              }`}
            >
              Know if it is
              <span className={activeMode === 'slopcheck' ? 'text-stage-vermilion' : ''}>.</span>
            </span>
          </h1>
          <p className="mt-7 max-w-[42ch] text-[17px] leading-relaxed text-stage-muted md:text-[19px]">
            Engineering partnership and software assessment from Melbourne.
          </p>

          <div
            role="group"
            aria-label="Preview interactive geometry state"
            className="mt-7 inline-flex max-w-full flex-nowrap items-center gap-1 border border-stage-rule bg-stage/85 p-1 backdrop-blur-xs"
          >
            {MODE_OPTIONS.map((option) => {
              const selected = activeMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setPinnedMode(option.id);
                    setHoverMode(null);
                  }}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap px-2 py-1 font-mono text-[10.5px] font-medium transition-colors sm:px-2.5 sm:text-[11px] ${
                    selected
                      ? option.id === 'slopcheck'
                        ? 'bg-stage-vermilion text-stage'
                        : option.id === 'fde'
                          ? 'bg-stage-cobalt text-stage'
                          : 'bg-stage-ink text-stage'
                      : 'text-stage-muted hover:text-stage-ink'
                  }`}
                >
                  <span className="opacity-70 tabular">{option.code}</span>
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Two Customer Journeys */}
      <div className="relative z-10 border-t border-stage-rule bg-stage/92 backdrop-blur-[2px]">
        <div className="container-page grid md:grid-cols-2">
          <a
            href="/services"
            onMouseEnter={() => setHoverMode('fde')}
            onMouseLeave={() => setHoverMode(null)}
            onFocus={() => setHoverMode('fde')}
            onBlur={() => setHoverMode(null)}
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
            onMouseEnter={() => setHoverMode('slopcheck')}
            onMouseLeave={() => setHoverMode(null)}
            onFocus={() => setHoverMode('slopcheck')}
            onBlur={() => setHoverMode(null)}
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
