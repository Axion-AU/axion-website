import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME_PATH =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// Load self-hosted latin WOFF2 fonts as base64 data URIs so rendering is 100% offline and deterministic.
function loadFontDataUri(relPath) {
  const buf = readFileSync(resolve(ROOT, relPath));
  return `data:font/woff2;base64,${buf.toString('base64')}`;
}

const FONT_CSS = `
@font-face {
  font-family: "Archivo Variable";
  src: url("${loadFontDataUri('node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')}") format("woff2");
  font-weight: 100 900;
  font-stretch: 62.5% 125%;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "JetBrains Mono";
  src: url("${loadFontDataUri('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2')}") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "JetBrains Mono";
  src: url("${loadFontDataUri('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2')}") format("woff2");
  font-weight: 500;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "JetBrains Mono";
  src: url("${loadFontDataUri('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')}") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: block;
}
`;

// Exact Axion Ventures geometric mark from src/components/Logo.astro (dark theme)
function axionLogoSvg(size = 36) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" style="display:block;flex-shrink:0">
  <rect x="1.75" y="1.75" width="20.5" height="20.5" stroke="#f4f4f0" stroke-width="1.5" />
  <text x="12" y="16" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="13.5" fill="#f4f4f0">A</text>
  <path d="M22.25 17.25 L22.25 22.25 L17.25 22.25" stroke="#5e87ff" stroke-width="1.5" stroke-linecap="square" />
</svg>`;
}

function stackedWordmark(size = 36, compact = false) {
  const topSize = compact ? 12 : 13;
  const subSize = compact ? 10 : 11;
  return `<div style="display:flex;align-items:center;gap:${compact ? 11 : 13}px">
    ${axionLogoSvg(size)}
    <div style="display:flex;flex-direction:column;gap:2px;line-height:1">
      <span style="font-family:'JetBrains Mono',monospace;font-size:${topSize}px;font-weight:600;letter-spacing:0.1em;color:#f4f4f0">AXION</span>
      <span style="font-family:'JetBrains Mono',monospace;font-size:${subSize}px;font-weight:500;letter-spacing:0.1em;color:#b0b8c5">VENTURES</span>
    </div>
  </div>`;
}

function inlineEyebrow(size = 22, suffix = 'MELBOURNE') {
  return `<div style="display:inline-flex;align-items:center;gap:10px">
    ${axionLogoSvg(size)}
    <span style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:600;letter-spacing:0.09em;color:#f4f4f0;font-variant-numeric:tabular-nums">AXION VENTURES</span>
    <span style="color:rgba(244,244,240,0.3);font-family:'JetBrains Mono',monospace;font-size:12px">/</span>
    <span style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:500;letter-spacing:0.06em;color:#b0b8c5;font-variant-numeric:tabular-nums">${suffix}</span>
  </div>`;
}

function signalChip(color, label, text = '', pad = '6px 11px', fontSize = 12) {
  return `<span style="display:inline-flex;align-items:center;gap:8px;padding:${pad};border:1px solid rgba(244,244,240,0.16);background:rgba(19,23,29,0.82);font-family:'JetBrains Mono',monospace;font-size:${fontSize}px;font-weight:500;letter-spacing:0.02em;color:#f4f4f0;font-variant-numeric:tabular-nums">
    <span style="width:7px;height:7px;background:${color};display:inline-block;flex-shrink:0"></span>
    <span style="font-weight:600">${label}</span>${text ? `<span style="color:#b0b8c5;font-weight:400">${text}</span>` : ''}
  </span>`;
}

const SHARED_CSS = `
${FONT_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  background: #0b0d10;
  color: #f4f4f0;
  font-family: "Archivo Variable", sans-serif;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
.stage {
  position: relative;
  overflow: hidden;
  background: #0b0d10;
}
.stage canvas {
  position: absolute;
  inset: 0;
  display: block;
}
.headline {
  font-family: "Archivo Variable", sans-serif;
  font-weight: 780;
  font-stretch: 110%;
  font-variation-settings: "wdth" 110, "wght" 780;
  line-height: 0.94;
  letter-spacing: -0.038em;
  color: #f4f4f0;
}
.mono {
  font-family: "JetBrains Mono", monospace;
  font-variant-numeric: tabular-nums;
}
`;

// Shared canvas renderer faithful to src/components/interactive/AxionHeroStage.tsx
const CANVAS_SCRIPT = `
function drawStageScene(cfg) {
  const canvas = document.getElementById('scene');
  if (!canvas) return;
  const { width, height } = cfg;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // Base fill
  ctx.fillStyle = '#0b0d10';
  ctx.fillRect(0, 0, width, height);

  // Subtle instrument radial glow behind assembly (restrained, architectural)
  const glowR = cfg.glowRadius ?? cfg.unit * 2.8;
  const glow = ctx.createRadialGradient(cfg.cx, cfg.cy, cfg.unit * 0.2, cfg.cx, cfg.cy, glowR);
  glow.addColorStop(0, 'rgba(26, 75, 255, 0.16)');
  glow.addColorStop(0.55, 'rgba(26, 75, 255, 0.05)');
  glow.addColorStop(1, 'rgba(11, 13, 16, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Optional horizontal desktop datum rails (YouTube TV canvas)
  if (cfg.rails) {
    for (const ry of cfg.rails) {
      ctx.strokeStyle = 'rgba(244, 244, 240, 0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, ry + 0.5);
      ctx.lineTo(width, ry + 0.5);
      ctx.stroke();

      // Subtle cobalt bracket accents near edges
      ctx.strokeStyle = 'rgba(94, 135, 255, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, ry + 0.5);
      ctx.lineTo(Math.min(260, width * 0.12), ry + 0.5);
      ctx.moveTo(width - Math.min(260, width * 0.12), ry + 0.5);
      ctx.lineTo(width, ry + 0.5);
      ctx.stroke();
    }
  }

  // Optional safe-area vertical bracket markers (subtle technical framing)
  if (cfg.safeFrame) {
    const sf = cfg.safeFrame;
    const arm = sf.arm ?? 16;
    ctx.strokeStyle = 'rgba(244, 244, 240, 0.22)';
    ctx.lineWidth = 1;
    const corners = [
      [sf.x, sf.y, 1, 1],
      [sf.x + sf.w, sf.y, -1, 1],
      [sf.x, sf.y + sf.h, 1, -1],
      [sf.x + sf.w, sf.y + sf.h, -1, -1],
    ];
    for (const [x, y, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x, y + sy * arm);
      ctx.lineTo(x, y);
      ctx.lineTo(x + sx * arm, y);
      ctx.stroke();
    }
  }

  // Build deterministic lattice
  const step = cfg.step ?? 56;
  const cols = Math.ceil(width / step) + 2;
  const rows = Math.ceil(height / step) + 2;
  const offsetX = (width - (cols - 1) * step) * 0.5;
  const offsetY = (height - (rows - 1) * step) * 0.5;
  const scanX = cfg.scanX;
  const clipTop = cfg.clipTop ?? 0;
  const clipBottom = cfg.clipBottom ?? height;

  const nodes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const bx = offsetX + c * step;
      const by = offsetY + r * step;
      const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const seed2 = Math.cos(c * 39.346 + r * 11.135) * 24634.6345;
      const frac2 = seed2 - Math.floor(seed2);

      let x = bx;
      let y = by;
      const ahead = bx > scanX + 4;
      if (ahead) {
        const ramp = clamp((bx - scanX) / 140, 0.28, 1);
        x += (frac - 0.5) * step * 0.68 * ramp;
        y += (frac2 - 0.5) * step * 0.68 * ramp;
      }

      nodes.push({ bx, by, x, y, col: c, row: r, ahead });
    }
  }

  function attenuation(px, py) {
    if (cfg.textZone) {
      const z = cfg.textZone;
      // Smooth rectangular falloff inside text zone so typography stays effortless to read
      const pad = z.pad ?? 70;
      const dx = Math.max(0, Math.max(z.x - px, px - (z.x + z.w)));
      const dy = Math.max(0, Math.max(z.y - py, py - (z.y + z.h)));
      const dist = Math.hypot(dx, dy);
      const t = clamp(dist / pad, 0, 1);
      const smooth = t * t * (3 - 2 * t);
      const minA = z.minAlpha ?? 0.14;
      return lerp(minA, 1, smooth);
    }
    return 1;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, clipTop, width, clipBottom - clipTop);
  ctx.clip();

  // Structural lattice spans
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const n = nodes[idx];
      const att = attenuation(n.bx, n.by);
      if (att < 0.04) continue;

      if (c < cols - 1) {
        const right = nodes[idx + 1];
        const isAhead = n.bx > scanX + 4 || right.bx > scanX + 4;
        ctx.lineWidth = 1;
        if (isAhead) {
          const strain = (Math.abs(n.x - n.bx) + Math.abs(right.x - right.bx)) / (step * 0.45);
          const alpha = clamp(0.24 + strain * 0.42, 0, 0.72) * att;
          ctx.strokeStyle = 'rgba(255, 90, 51, ' + alpha.toFixed(3) + ')';
        } else {
          // Verified Cobalt structural grid with subtle hierarchy
          const major = r % 2 === 0 || c % 2 === 0;
          const distToAssembly = Math.hypot(n.bx - cfg.cx, n.by - cfg.cy);
          const boost = clamp(1 - distToAssembly / (cfg.unit * 4.2), 0, 1) * 0.18;
          const alpha = ((major ? 0.24 : 0.12) + boost) * att;
          ctx.strokeStyle = 'rgba(94, 135, 255, ' + alpha.toFixed(3) + ')';
        }
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
      }

      if (r < rows - 1) {
        const down = nodes[idx + cols];
        const isAhead = n.bx > scanX + 4 || down.bx > scanX + 4;
        ctx.lineWidth = 1;
        if (isAhead) {
          const alpha = 0.26 * att;
          ctx.strokeStyle = 'rgba(255, 90, 51, ' + alpha.toFixed(3) + ')';
        } else {
          const major = c % 2 === 0 || r % 2 === 0;
          const distToAssembly = Math.hypot(n.bx - cfg.cx, n.by - cfg.cy);
          const boost = clamp(1 - distToAssembly / (cfg.unit * 4.2), 0, 1) * 0.18;
          const alpha = ((major ? 0.22 : 0.11) + boost) * att;
          ctx.strokeStyle = 'rgba(94, 135, 255, ' + alpha.toFixed(3) + ')';
        }
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(down.x, down.y);
        ctx.stroke();
      }

      // Verified Cobalt load-bearing diagonal trusses left of scanline
      if (!n.ahead && c < cols - 1 && r < rows - 1 && (c + r) % 2 === 0) {
        const diag = nodes[idx + cols + 1];
        if (!diag.ahead) {
          const alpha = 0.17 * att;
          ctx.strokeStyle = 'rgba(94, 135, 255, ' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(diag.x, diag.y);
          ctx.stroke();
        }
      }
    }
  }

  // Subtle unverified corner datum ticks for avatar-safe areas if requested
  if (cfg.avatarTicks) {
    const t = cfg.avatarTicks;
    ctx.strokeStyle = 'rgba(94, 135, 255, 0.26)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y - 10);
    ctx.lineTo(t.x, t.y + 10);
    ctx.moveTo(t.x - 10, t.y);
    ctx.lineTo(t.x + 10, t.y);
    ctx.stroke();
  }

  // Vertex joints and diagnostic reticles
  for (const n of nodes) {
    const att = attenuation(n.bx, n.by);
    if (att < 0.08) continue;
    const nearScan = Math.abs(n.bx - scanX) < 38;
    const isMajor = n.col % 2 === 0 && n.row % 2 === 0;
    const isFault = n.bx > scanX + 20 && (n.col + n.row * 2) % 3 === 0;

    if (nearScan && n.row % 2 === 0) {
      const lockA = clamp((1 - Math.abs(n.bx - scanX) / 38) * 1.15, 0, 0.95) * att;
      ctx.strokeStyle = 'rgba(255, 90, 51, ' + lockA.toFixed(3) + ')';
      ctx.lineWidth = 1.25;
      ctx.strokeRect(n.x - 5.5, n.y - 5.5, 11, 11);
    } else if (isFault) {
      ctx.strokeStyle = 'rgba(255, 90, 51, ' + (0.62 * att).toFixed(3) + ')';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(n.x - 4, n.y - 4);
      ctx.lineTo(n.x + 4, n.y + 4);
      ctx.moveTo(n.x + 4, n.y - 4);
      ctx.lineTo(n.x - 4, n.y + 4);
      ctx.stroke();
    } else if (isMajor && !n.ahead) {
      ctx.fillStyle = 'rgba(94, 135, 255, ' + (0.48 * att).toFixed(3) + ')';
      ctx.fillRect(n.x - 1.75, n.y - 1.75, 3.5, 3.5);
    }
  }

  // Diagnostic Vermilion scanline + subtle trailing wash
  const washW = cfg.washWidth ?? 96;
  const wash = ctx.createLinearGradient(scanX - washW, 0, scanX, 0);
  wash.addColorStop(0, 'rgba(255, 90, 51, 0)');
  wash.addColorStop(1, 'rgba(255, 90, 51, 0.14)');
  ctx.fillStyle = wash;
  ctx.fillRect(Math.max(0, scanX - washW), clipTop, Math.min(washW, scanX), clipBottom - clipTop);

  ctx.strokeStyle = 'rgba(255, 90, 51, 0.94)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(scanX, clipTop);
  ctx.lineTo(scanX, clipBottom);
  ctx.stroke();

  // Top/bottom scanline caps
  ctx.fillStyle = '#ff5a33';
  ctx.fillRect(scanX - 4, clipTop, 8, 3);
  ctx.fillRect(scanX - 4, clipBottom - 3, 8, 3);

  // Centerpiece Axion Architectural Assembly (faithful to AxionHeroStage.tsx)
  drawAssembly(ctx, cfg.cx, cfg.cy, cfg.unit, cfg.showCoords !== false, scanX, cfg.coordLabel);

  ctx.restore();
}

function drawAssembly(ctx, cx, cy, unit, showCoords, scanX, coordLabel) {
  ctx.save();
  ctx.translate(cx, cy);

  const outer = unit * 1.46;

  // Soft solid obsidian backing disc inside outer frame so truss reads crisp over lattice
  ctx.fillStyle = 'rgba(11, 13, 16, 0.72)';
  ctx.fillRect(-outer, -outer, outer * 2, outer * 2);

  // Subtle internal cross-hair grid inside assembly
  ctx.strokeStyle = 'rgba(94, 135, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-outer, -outer * 0.5);
  ctx.lineTo(outer, -outer * 0.5);
  ctx.moveTo(-outer, outer * 0.5);
  ctx.lineTo(outer, outer * 0.5);
  ctx.moveTo(-outer * 0.5, -outer);
  ctx.lineTo(-outer * 0.5, outer);
  ctx.moveTo(outer * 0.5, -outer);
  ctx.lineTo(outer * 0.5, outer);
  ctx.stroke();

  // 1. Outer square datum frame
  ctx.strokeStyle = 'rgba(94, 135, 255, 0.62)';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(-outer, -outer, outer * 2, outer * 2);

  // Bold bottom-right structural Cobalt L-bracket (echoes Axion logo mark)
  const bracketArm = outer * 0.88;
  const bracketT = Math.max(5, Math.min(10, unit * 0.088));
  ctx.fillStyle = '#5e87ff';
  ctx.fillRect(outer - bracketArm, outer - bracketT, bracketArm, bracketT);
  ctx.fillRect(outer - bracketT, outer - bracketArm, bracketT, bracketArm);

  // Precision corner registration ticks on remaining 3 corners
  const tick = Math.max(9, Math.min(16, unit * 0.14));
  ctx.strokeStyle = '#5e87ff';
  ctx.lineWidth = 1.75;
  for (const [x, y, sx, sy] of [
    [-outer, -outer, 1, 1],
    [outer, -outer, -1, 1],
    [-outer, outer, 1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y + sy * tick);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * tick, y);
    ctx.stroke();
  }

  // 2. Concentric structural tolerance ring with 8 radial degree ticks
  const ringR = unit * 1.12;
  ctx.strokeStyle = 'rgba(94, 135, 255, 0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // Outer fine calibration arc
  ctx.strokeStyle = 'rgba(244, 244, 240, 0.14)';
  ctx.setLineDash([3, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, ringR * 1.09, -Math.PI * 0.42, Math.PI * 0.16);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let k = 0; k < 8; k++) {
    const angle = (k * Math.PI) / 4;
    const innerR = ringR - (k % 2 === 0 ? 7 : 4);
    const outerR = ringR + (k % 2 === 0 ? 7 : 4);
    ctx.strokeStyle = k % 2 === 0 ? 'rgba(94, 135, 255, 0.85)' : 'rgba(244, 244, 240, 0.32)';
    ctx.lineWidth = k % 2 === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
    ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    ctx.stroke();
  }

  // 3. Inner blueprint square + translucent architectural planes
  const mid = unit * 0.88;
  ctx.fillStyle = 'rgba(94, 135, 255, 0.12)';
  ctx.fillRect(-mid, -mid, mid * 0.72, mid * 0.72);
  ctx.fillRect(mid * 0.28, mid * 0.28, mid * 0.72, mid * 0.72);

  ctx.strokeStyle = 'rgba(94, 135, 255, 0.82)';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(-mid, -mid, mid * 2, mid * 2);

  // Italic-A primary blueprint coordinates (mirrors serif italic A mark)
  const apexX = unit * 0.16;
  const apexY = -unit * 0.6;
  const leftFootX = -unit * 0.46;
  const leftFootY = unit * 0.56;
  const rightFootX = unit * 0.34;
  const rightFootY = unit * 0.56;
  const crossT = 0.62;
  const crossY = apexY + (leftFootY - apexY) * crossT;
  const crossLeftX = apexX + (leftFootX - apexX) * crossT;
  const crossRightX = apexX + (rightFootX - apexX) * crossT;

  // Load-bearing Cobalt triangulation inside square frame
  ctx.strokeStyle = 'rgba(94, 135, 255, 0.62)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-mid, -mid);
  ctx.lineTo(apexX, apexY);
  ctx.moveTo(mid, -mid);
  ctx.lineTo(apexX, apexY);
  ctx.moveTo(-mid, mid);
  ctx.lineTo(leftFootX, leftFootY);
  ctx.moveTo(mid, mid);
  ctx.lineTo(rightFootX, rightFootY);
  ctx.moveTo(apexX, apexY);
  ctx.lineTo((crossLeftX + crossRightX) * 0.5, crossY);
  ctx.stroke();

  // Subtle dashed projection lines to outer frame
  ctx.strokeStyle = 'rgba(244, 244, 240, 0.18)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(leftFootX, leftFootY);
  ctx.lineTo(leftFootX, outer);
  ctx.moveTo(rightFootX, rightFootY);
  ctx.lineTo(rightFootX, outer);
  ctx.stroke();
  ctx.setLineDash([]);

  // Primary italic-A structural truss
  ctx.strokeStyle = '#f4f4f0';
  ctx.lineWidth = Math.max(2, unit * 0.022);
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(leftFootX - unit * 0.11, leftFootY);
  ctx.lineTo(leftFootX + unit * 0.11, leftFootY);
  ctx.moveTo(leftFootX, leftFootY);
  ctx.lineTo(apexX, apexY);
  ctx.lineTo(rightFootX, rightFootY);
  ctx.moveTo(rightFootX - unit * 0.12, rightFootY);
  ctx.lineTo(rightFootX + unit * 0.12, rightFootY);
  ctx.moveTo(crossLeftX, crossY);
  ctx.lineTo(crossRightX, crossY);
  ctx.stroke();

  // Structural vertex joints
  const jointS = Math.max(5, Math.min(7, unit * 0.056));
  for (const [jx, jy] of [
    [apexX, apexY],
    [leftFootX, leftFootY],
    [rightFootX, rightFootY],
    [crossLeftX, crossY],
    [crossRightX, crossY],
  ]) {
    ctx.fillStyle = '#5e87ff';
    ctx.fillRect(jx - jointS * 0.5, jy - jointS * 0.5, jointS, jointS);
    ctx.strokeStyle = '#0b0d10';
    ctx.lineWidth = 1;
    ctx.strokeRect(jx - jointS * 0.5, jy - jointS * 0.5, jointS, jointS);
  }

  // Stage Vermilion datum nucleus at crossbar intersection
  const nx = (crossLeftX + crossRightX) * 0.5;
  const ny = crossY;
  const core = Math.max(6, Math.min(11, unit * 0.095));
  ctx.fillStyle = '#ff5a33';
  ctx.fillRect(nx - core, ny - core, core * 2, core * 2);
  ctx.strokeStyle = '#0b0d10';
  ctx.lineWidth = 2;
  ctx.strokeRect(nx - core, ny - core, core * 2, core * 2);

  // 4. Cardinal axis registration extensions
  ctx.strokeStyle = 'rgba(94, 135, 255, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-outer * 1.18, 0);
  ctx.lineTo(-mid, 0);
  ctx.moveTo(mid, 0);
  ctx.lineTo(outer * 1.18, 0);
  ctx.moveTo(0, -outer * 1.18);
  ctx.lineTo(0, -mid);
  ctx.moveTo(0, mid);
  ctx.lineTo(0, outer * 1.18);
  ctx.stroke();

  // Subtle architectural coordinate telemetry
  if (showCoords) {
    const label = coordLabel || '37.81°S 144.96°E';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(176, 184, 197, 0.72)';
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.fillText(label, -outer, -outer - 8);

    ctx.fillStyle = 'rgba(94, 135, 255, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText('VERIFIED', outer, -outer - 8);
  }

  ctx.restore();
}

function drawAvatarScene(cfg) {
  const canvas = document.getElementById('scene');
  if (!canvas) return;
  const { size, theme, shape, box } = cfg;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const half = box / 2;
  const isDark = theme === 'dark';

  // Background fill
  ctx.fillStyle = isDark ? '#0b0d10' : '#f4f4f0';
  ctx.fillRect(0, 0, size, size);

  // Subtle instrument glow behind mark on dark theme
  if (isDark) {
    const glow = ctx.createRadialGradient(cx, cy, box * 0.15, cx, cy, size * 0.56);
    glow.addColorStop(0, 'rgba(26, 75, 255, 0.18)');
    glow.addColorStop(0.55, 'rgba(26, 75, 255, 0.05)');
    glow.addColorStop(1, 'rgba(11, 13, 16, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  }

  // Architectural background grid (Cobalt lattice on dark; Swiss drafting grid on light)
  const step = 50;
  ctx.lineWidth = 1;
  ctx.strokeStyle = isDark ? 'rgba(94, 135, 255, 0.14)' : 'rgba(17, 19, 21, 0.065)';
  for (let p = step; p < size; p += step) {
    ctx.beginPath();
    ctx.moveTo(p + 0.5, 0);
    ctx.lineTo(p + 0.5, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p + 0.5);
    ctx.lineTo(size, p + 0.5);
    ctx.stroke();
  }

  // Subtle major vertex dots on dark lattice
  if (isDark) {
    ctx.fillStyle = 'rgba(94, 135, 255, 0.34)';
    for (let y = step * 2; y < size; y += step * 2) {
      for (let x = step * 2; x < size; x += step * 2) {
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    }
  }

  // Square inset hairline border (frames dark avatars cleanly in dark UIs)
  if (shape === 'square') {
    ctx.strokeStyle = isDark ? 'rgba(244, 244, 240, 0.16)' : 'rgba(17, 19, 21, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);
  }

  // Concentric structural tolerance ring for circular-crop profiles
  if (shape === 'circle') {
    const ringR = 352;
    ctx.strokeStyle = isDark ? 'rgba(94, 135, 255, 0.5)' : 'rgba(17, 19, 21, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Secondary fine calibration ring
    ctx.strokeStyle = isDark ? 'rgba(244, 244, 240, 0.1)' : 'rgba(26, 75, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR - 18, 0, Math.PI * 2);
    ctx.stroke();

    // 8 radial cardinal/45-degree calibration ticks (cardinals reach 364px, clear of 400px mask)
    for (let k = 0; k < 8; k++) {
      const angle = (k * Math.PI) / 4;
      const isCardinal = k % 2 === 0;
      const innerR = ringR - (isCardinal ? 12 : 8);
      const outerR = ringR + (isCardinal ? 12 : 7);
      ctx.strokeStyle = isCardinal
        ? (isDark ? 'rgba(94, 135, 255, 0.9)' : '#1a4bff')
        : (isDark ? 'rgba(244, 244, 240, 0.35)' : 'rgba(17, 19, 21, 0.32)');
      ctx.lineWidth = isCardinal ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
      ctx.stroke();
    }
  }

  // Mark backing plate (keeps mark crisp above grid)
  ctx.fillStyle = isDark ? 'rgba(11, 13, 16, 0.88)' : 'rgba(244, 244, 240, 0.9)';
  ctx.fillRect(cx - half, cy - half, box, box);

  // Subtle inner blueprint triangulation hairlines inside square mark
  ctx.strokeStyle = isDark ? 'rgba(94, 135, 255, 0.2)' : 'rgba(26, 75, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - half, cy - half);
  ctx.lineTo(cx + half, cy + half);
  ctx.moveTo(cx + half, cy - half);
  ctx.lineTo(cx - half, cy + half);
  ctx.moveTo(cx - half, cy);
  ctx.lineTo(cx + half, cy);
  ctx.moveTo(cx, cy - half);
  ctx.lineTo(cx, cy + half);
  ctx.stroke();

  // Subtle translucent architectural planes echoing AxionHeroStage
  const plane = box * 0.2;
  ctx.fillStyle = isDark ? 'rgba(94, 135, 255, 0.08)' : 'rgba(26, 75, 255, 0.05)';
  ctx.fillRect(cx - half, cy - half, plane, plane);
  ctx.fillRect(cx + half - plane, cy + half - plane, plane, plane);

  // Primary Axion square frame
  const strokeW = shape === 'circle' ? 9 : 10;
  ctx.strokeStyle = isDark ? '#f4f4f0' : '#111315';
  ctx.lineWidth = strokeW;
  ctx.strokeRect(cx - half + strokeW / 2, cy - half + strokeW / 2, box - strokeW, box - strokeW);

  // Bold bottom-right Cobalt L-bracket (visible even at 32x32px avatar scale)
  const arm = Math.round(box * 0.42);
  const bracketT = shape === 'circle' ? 16 : 18;
  ctx.fillStyle = isDark ? '#5e87ff' : '#1a4bff';
  ctx.fillRect(cx + half - arm, cy + half - bracketT, arm, bracketT);
  ctx.fillRect(cx + half - bracketT, cy + half - arm, bracketT, arm);

  // Restrained Vermilion / Orange datum registration pip at inner top-right corner
  const pip = shape === 'circle' ? 14 : 16;
  const pipInset = strokeW + 18;
  ctx.fillStyle = isDark ? '#ff5a33' : '#ff4518';
  ctx.fillRect(cx + half - pipInset - pip, cy - half + pipInset, pip, pip);

  // Subtle outer corner registration ticks on square variant
  if (shape === 'square') {
    const tickOff = 22;
    const tickLen = 24;
    ctx.strokeStyle = isDark ? 'rgba(94, 135, 255, 0.6)' : 'rgba(26, 75, 255, 0.45)';
    ctx.lineWidth = 2;
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
    ]) {
      const tx = cx + sx * (half + tickOff);
      const ty = cy + sy * (half + tickOff);
      ctx.beginPath();
      ctx.moveTo(tx, ty - sy * tickLen);
      ctx.lineTo(tx, ty);
      ctx.lineTo(tx - sx * tickLen, ty);
      ctx.stroke();
    }
  }
}
`;

function avatarBodyHtml({ size, theme, box }) {
  const ink = theme === 'dark' ? '#f4f4f0' : '#111315';
  const fontSize = Math.round(box * 0.62);
  const cx = size / 2;
  const cy = size / 2;
  // Optical horizontal centering shifts slightly right so left/right serif feet sit evenly in the square.
  const textX = Math.round(cx + box * 0.018);
  const textY = Math.round(cy + box * 0.208);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="position:relative;z-index:2;display:block">
    <text x="${textX}" y="${textY}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${fontSize}" fill="${ink}">A</text>
  </svg>`;
}

function buildPage({ width, height, bodyHtml, canvasConfig }) {
  const renderer = canvasConfig.renderer === 'avatar' ? 'drawAvatarScene' : 'drawStageScene';
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8" />
<style>
${SHARED_CSS}
.stage { width: ${width}px; height: ${height}px; }
</style>
</head>
<body>
<div class="stage">
  <canvas id="scene"></canvas>
  ${bodyHtml}
</div>
<script>
${CANVAS_SCRIPT}
window.__render = function() {
  ${renderer}(${JSON.stringify(canvasConfig)});
};
window.__render();
</script>
</body>
</html>`;
}

// 8 bespoke-composed deliverables
const ASSETS = [
  // 1. OG Image (1200 x 630)
  {
    out: 'public/og.png',
    width: 1200,
    height: 630,
    canvasConfig: {
      width: 1200,
      height: 630,
      cx: 922,
      cy: 292,
      unit: 102,
      scanX: 1102,
      step: 52,
      clipTop: 82,
      clipBottom: 496,
      washWidth: 88,
      textZone: { x: 42, y: 120, w: 690, h: 330, pad: 70, minAlpha: 0.14 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:1200px;height:630px;display:flex;flex-direction:column;justify-content:space-between">
        <div style="height:82px;padding:0 56px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(244,244,240,0.14);background:#0b0d10">
          ${stackedWordmark(36)}
          <div class="mono" style="display:flex;align-items:center;gap:14px;font-size:12px;font-weight:500;letter-spacing:0.06em;color:#b0b8c5">
            <span>MELBOURNE · AUSTRALIA</span>
            <span style="color:rgba(244,244,240,0.28)">|</span>
            <span style="color:#f4f4f0;font-weight:600;letter-spacing:0.02em">axionventures.com.au</span>
          </div>
        </div>

        <div style="flex:1;display:flex;align-items:center;padding:0 56px">
          <div style="max-width:680px">
            <h1 class="headline" style="font-size:54px;font-stretch:106%;font-variation-settings:'wdth' 106,'wght' 780;line-height:0.98">
              <span style="display:block;white-space:nowrap">Build reliable software<span style="color:#5e87ff">.</span></span>
              <span style="display:block;white-space:nowrap">Verify before launch<span style="color:#ff5a33">.</span></span>
            </h1>
            <p style="margin-top:26px;max-width:44ch;font-size:20px;line-height:1.45;color:#b0b8c5;font-weight:400">
              Melbourne software engineering studio and independent code verification.
            </p>
          </div>
        </div>

        <div style="height:134px;display:grid;grid-template-columns:1fr 1fr">
          <div style="background:rgba(15,31,77,0.96);border-top:2px solid #1a4bff;border-right:1px solid rgba(244,244,240,0.14);padding:24px 36px 24px 56px;display:flex;flex-direction:column;justify-content:center;gap:7px">
            <div class="mono" style="display:flex;align-items:center;gap:9px;font-size:11.5px;font-weight:600;letter-spacing:0.07em;color:#5e87ff">
              <span style="width:8px;height:8px;background:#1a4bff;display:inline-block"></span>
              <span>ENGINEERING</span>
            </div>
            <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em;color:#f4f4f0;line-height:1.15">On-call Software Engineering</div>
            <div style="font-size:14px;color:#c7d6ff;line-height:1.35">Scoping, AI prototype rescue &amp; fixed-fee assessments</div>
          </div>

          <div style="background:rgba(43,19,13,0.96);border-top:2px solid #ff5a33;padding:24px 56px 24px 36px;display:flex;flex-direction:column;justify-content:center;gap:7px">
            <div class="mono" style="display:flex;align-items:center;gap:9px;font-size:11.5px;font-weight:600;letter-spacing:0.07em;color:#ff5a33">
              <span style="width:8px;height:8px;background:#ff5a33;display:inline-block"></span>
              <span>AXION ASSURE</span>
            </div>
            <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em;color:#f4f4f0;line-height:1.15">Independent Verification</div>
            <div style="font-size:14px;color:#f2c5b8;line-height:1.35">SlopCheck audits, tender claims &amp; CI checks</div>
          </div>
        </div>
      </div>
    `,
  },

  // 2. LinkedIn Company Header (2256 x 382 — 2x of 1128 x 191)
  {
    out: 'public/images/social/linkedin-company-header.png',
    width: 2256,
    height: 382,
    canvasConfig: {
      width: 2256,
      height: 382,
      cx: 1890,
      cy: 194,
      unit: 94,
      scanX: 2054,
      step: 48,
      washWidth: 88,
      textZone: { x: 365, y: 50, w: 1280, h: 282, pad: 76, minAlpha: 0.12 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:2256px;height:382px;display:flex;align-items:center;padding-left:392px">
        <div style="max-width:1280px;display:flex;flex-direction:column;gap:22px">
          ${inlineEyebrow(24, 'MELBOURNE · AUSTRALIA')}
          <h1 class="headline" style="font-size:50px;white-space:nowrap;font-stretch:106%;font-variation-settings:'wdth' 106,'wght' 780">
            Build reliable software<span style="color:#5e87ff">.</span> Verify before launch<span style="color:#ff5a33">.</span>
          </h1>
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:nowrap">
            ${signalChip('#1a4bff', 'Engineering', ' · On-call & rescue', '7px 14px', 14)}
            ${signalChip('#ff5a33', 'Axion Assure', ' · SlopCheck & CI', '7px 14px', 14)}
            <span class="mono" style="margin-left:10px;font-size:14px;color:#b0b8c5;letter-spacing:0.02em">axionventures.com.au</span>
          </div>
        </div>
      </div>
    `,
  },

  // 3. LinkedIn Personal Cover (1584 x 396)
  {
    out: 'public/images/social/linkedin-personal-header.png',
    width: 1584,
    height: 396,
    canvasConfig: {
      width: 1584,
      height: 396,
      cx: 1312,
      cy: 202,
      unit: 94,
      scanX: 1492,
      step: 48,
      washWidth: 78,
      textZone: { x: 432, y: 48, w: 690, h: 300, pad: 70, minAlpha: 0.12 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:1584px;height:396px;display:flex;align-items:center;padding-left:456px">
        <div style="max-width:650px;display:flex;flex-direction:column;gap:20px">
          ${inlineEyebrow(22, 'MELBOURNE')}
          <h1 class="headline" style="font-size:48px">
            <span style="display:block">Build reliable software<span style="color:#5e87ff">.</span></span>
            <span style="display:block">Verify before launch<span style="color:#ff5a33">.</span></span>
          </h1>
          <div style="display:flex;align-items:center;gap:12px">
            ${signalChip('#1a4bff', 'Engineering', '', '6px 12px', 12)}
            ${signalChip('#ff5a33', 'Axion Assure', '', '6px 12px', 12)}
            <span class="mono" style="margin-left:6px;font-size:12.5px;color:#b0b8c5">axionventures.com.au</span>
          </div>
        </div>
      </div>
    `,
  },

  // 4. GitHub Org Banner (1280 x 320)
  {
    out: 'public/images/social/github-org-banner.png',
    width: 1280,
    height: 320,
    canvasConfig: {
      width: 1280,
      height: 320,
      cx: 1052,
      cy: 164,
      unit: 78,
      scanX: 1180,
      step: 40,
      washWidth: 68,
      textZone: { x: 40, y: 30, w: 785, h: 260, pad: 64, minAlpha: 0.12 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:1280px;height:320px;border:1px solid rgba(244,244,240,0.16);display:flex;align-items:center;padding-left:64px">
        <div style="max-width:740px;display:flex;flex-direction:column;gap:16px">
          ${inlineEyebrow(22, 'github.com/Axion-AU')}
          <h1 class="headline" style="font-size:44px">
            <span style="display:block">Build reliable software<span style="color:#5e87ff">.</span></span>
            <span style="display:block">Verify before launch<span style="color:#ff5a33">.</span></span>
          </h1>
          <div style="display:flex;align-items:center;gap:12px">
            ${signalChip('#1a4bff', 'Engineering', '', '5px 11px', 11.5)}
            ${signalChip('#ff5a33', 'SlopCheck · Bundlebound · QuarantineCheck', '', '5px 11px', 11.5)}
          </div>
        </div>
      </div>
    `,
  },

  // 5. GitHub Social Preview (1280 x 640)
  {
    out: 'public/images/social/github-social-preview.png',
    width: 1280,
    height: 640,
    canvasConfig: {
      width: 1280,
      height: 640,
      cx: 988,
      cy: 298,
      unit: 102,
      scanX: 1164,
      step: 52,
      clipTop: 104,
      clipBottom: 510,
      washWidth: 82,
      textZone: { x: 52, y: 120, w: 690, h: 330, pad: 70, minAlpha: 0.13 },
      safeFrame: { x: 32, y: 28, w: 1216, h: 584, arm: 18 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:1280px;height:640px;padding:48px 64px;display:flex;flex-direction:column;justify-content:space-between">
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:20px;border-bottom:1px solid rgba(244,244,240,0.14)">
          ${stackedWordmark(34)}
          <span class="mono" style="font-size:13px;font-weight:600;letter-spacing:0.03em;color:#f4f4f0;padding:6px 12px;border:1px solid rgba(244,244,240,0.18);background:rgba(19,23,29,0.92)">github.com/Axion-AU</span>
        </div>

        <div style="flex:1;display:flex;align-items:center">
          <div style="max-width:680px">
            <h1 class="headline" style="font-size:54px;font-stretch:106%;font-variation-settings:'wdth' 106,'wght' 780;line-height:0.98">
              <span style="display:block;white-space:nowrap">Build reliable software<span style="color:#5e87ff">.</span></span>
              <span style="display:block;white-space:nowrap">Verify before launch<span style="color:#ff5a33">.</span></span>
            </h1>
            <p style="margin-top:24px;max-width:44ch;font-size:19px;line-height:1.45;color:#b0b8c5">
              Open-source verification tools and software engineering from Melbourne.
            </p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;border:1px solid rgba(244,244,240,0.16);background:#0b0d10">
          <div style="background:#0f1f4d;border-top:2px solid #1a4bff;border-right:1px solid rgba(244,244,240,0.14);padding:18px 24px;display:flex;flex-direction:column;gap:4px">
            <div class="mono" style="display:flex;align-items:center;gap:8px;font-size:11px;font-weight:600;letter-spacing:0.07em;color:#5e87ff">
              <span style="width:7px;height:7px;background:#1a4bff;display:inline-block"></span>
              <span>ENGINEERING</span>
            </div>
            <div style="font-size:14.5px;color:#dbe5ff">Scoping, AI prototype rescue &amp; fixed-fee assessments</div>
          </div>
          <div style="background:#2b130d;border-top:2px solid #ff5a33;padding:18px 24px;display:flex;flex-direction:column;gap:4px">
            <div class="mono" style="display:flex;align-items:center;gap:8px;font-size:11px;font-weight:600;letter-spacing:0.07em;color:#ff5a33">
              <span style="width:7px;height:7px;background:#ff5a33;display:inline-block"></span>
              <span>AXION ASSURE</span>
            </div>
            <div style="font-size:14.5px;color:#f2c5b8">SlopCheck, Bundlebound &amp; QuarantineCheck</div>
          </div>
        </div>
      </div>
    `,
  },

  // 6. X / Twitter & Bluesky / Mastodon Header (1500 x 500)
  {
    out: 'public/images/social/x-bluesky-header.png',
    width: 1500,
    height: 500,
    canvasConfig: {
      width: 1500,
      height: 500,
      cx: 1244,
      cy: 254,
      unit: 108,
      scanX: 1412,
      step: 52,
      washWidth: 84,
      textZone: { x: 372, y: 80, w: 670, h: 340, pad: 74, minAlpha: 0.12 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:1500px;height:500px;display:flex;align-items:center;padding:56px 0 56px 394px">
        <div style="max-width:640px;display:flex;flex-direction:column;gap:22px">
          ${inlineEyebrow(24, 'MELBOURNE')}
          <h1 class="headline" style="font-size:51px">
            <span style="display:block">Build reliable software<span style="color:#5e87ff">.</span></span>
            <span style="display:block">Verify before launch<span style="color:#ff5a33">.</span></span>
          </h1>
          <div style="display:flex;align-items:center;gap:12px">
            ${signalChip('#1a4bff', 'Engineering', '', '6px 12px', 12)}
            ${signalChip('#ff5a33', 'Axion Assure', '', '6px 12px', 12)}
            <span class="mono" style="margin-left:6px;font-size:12.5px;color:#b0b8c5">axionventures.com.au</span>
          </div>
        </div>
      </div>
    `,
  },

  // 7. Facebook Cover (1640 x 624) — mobile safe zone x:240..1400, y:60..564, avatar clear x<350 y>380
  {
    out: 'public/images/social/facebook-cover.png',
    width: 1640,
    height: 624,
    canvasConfig: {
      width: 1640,
      height: 624,
      cx: 1188,
      cy: 314,
      unit: 104,
      scanX: 1356,
      step: 52,
      washWidth: 84,
      textZone: { x: 332, y: 120, w: 660, h: 384, pad: 74, minAlpha: 0.13 },
      safeFrame: { x: 240, y: 60, w: 1160, h: 504, arm: 16 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:1640px;height:624px;display:flex;align-items:center;padding:60px 240px 60px 356px">
        <div style="max-width:630px;display:flex;flex-direction:column;gap:22px">
          ${inlineEyebrow(24, 'MELBOURNE · AUSTRALIA')}
          <h1 class="headline" style="font-size:49px">
            <span style="display:block">Build reliable software<span style="color:#5e87ff">.</span></span>
            <span style="display:block">Verify before launch<span style="color:#ff5a33">.</span></span>
          </h1>
          <div style="display:flex;align-items:center;gap:12px">
            ${signalChip('#1a4bff', 'Engineering', '', '6px 12px', 12)}
            ${signalChip('#ff5a33', 'Axion Assure', '', '6px 12px', 12)}
            <span class="mono" style="margin-left:6px;font-size:12.5px;color:#b0b8c5">axionventures.com.au</span>
          </div>
        </div>
      </div>
    `,
  },

  // 8. YouTube Banner (2560 x 1440) — strict universal safe zone x:507..2053, y:508..932
  {
    out: 'public/images/social/youtube-banner.png',
    width: 2560,
    height: 1440,
    canvasConfig: {
      width: 2560,
      height: 1440,
      cx: 1762,
      cy: 722,
      unit: 108,
      scanX: 1938,
      step: 64,
      washWidth: 112,
      rails: [508, 932],
      safeFrame: { x: 507, y: 508, w: 1546, h: 424, arm: 20 },
      textZone: { x: 530, y: 528, w: 940, h: 384, pad: 86, minAlpha: 0.13 },
      showCoords: true,
    },
    bodyHtml: `
      <div style="position:relative;z-index:2;width:2560px;height:1440px">
        <div style="position:absolute;left:564px;top:508px;width:900px;height:424px;display:flex;flex-direction:column;justify-content:center;gap:24px">
          ${inlineEyebrow(26, 'MELBOURNE · AUSTRALIA')}
          <h1 class="headline" style="font-size:64px">
            <span style="display:block">Build reliable software<span style="color:#5e87ff">.</span></span>
            <span style="display:block">Verify before launch<span style="color:#ff5a33">.</span></span>
          </h1>
          <div style="display:flex;align-items:center;gap:14px">
            ${signalChip('#1a4bff', 'Engineering', ' · On-call & rescue', '7px 14px', 13.5)}
            ${signalChip('#ff5a33', 'Axion Assure', ' · SlopCheck & CI', '7px 14px', 13.5)}
            <span class="mono" style="margin-left:8px;font-size:13.5px;color:#b0b8c5">axionventures.com.au</span>
          </div>
        </div>
      </div>
    `,
  },

  // 9. Square Dark Avatar (800 x 800) — LinkedIn Company, GitHub Org
  {
    out: 'public/images/social/avatar-square-dark.png',
    width: 800,
    height: 800,
    canvasConfig: { renderer: 'avatar', size: 800, theme: 'dark', shape: 'square', box: 480 },
    bodyHtml: avatarBodyHtml({ size: 800, theme: 'dark', box: 480 }),
  },

  // 10. Circle Dark Avatar (800 x 800) — X, Bluesky, Mastodon, YouTube, Facebook, LinkedIn Personal, Discord/Slack
  {
    out: 'public/images/social/avatar-circle-dark.png',
    width: 800,
    height: 800,
    canvasConfig: { renderer: 'avatar', size: 800, theme: 'dark', shape: 'circle', box: 410 },
    bodyHtml: avatarBodyHtml({ size: 800, theme: 'dark', box: 410 }),
  },

  // 11. Square Light Avatar (800 x 800) — Chalk Bone light variant for contrast over dark headers
  {
    out: 'public/images/social/avatar-square-light.png',
    width: 800,
    height: 800,
    canvasConfig: { renderer: 'avatar', size: 800, theme: 'light', shape: 'square', box: 480 },
    bodyHtml: avatarBodyHtml({ size: 800, theme: 'light', box: 480 }),
  },

  // 12. Circle Light Avatar (800 x 800) — Circular-crop Chalk Bone light variant
  {
    out: 'public/images/social/avatar-circle-light.png',
    width: 800,
    height: 800,
    canvasConfig: { renderer: 'avatar', size: 800, theme: 'light', shape: 'circle', box: 410 },
    bodyHtml: avatarBodyHtml({ size: 800, theme: 'light', box: 410 }),
  },
];

// Minimal zero-dependency Chrome DevTools Protocol client using Node 24 built-in WebSocket.
class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.closed = false;
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) {
          reject(new Error(`CDP error ${msg.error.code}: ${msg.error.message}`));
        } else {
          resolve(msg.result);
        }
      }
    });
    const handleClose = (err) => {
      if (this.closed) return;
      this.closed = true;
      for (const { reject } of this.pending.values()) {
        reject(err);
      }
      this.pending.clear();
    };
    this.ws.addEventListener('close', () => handleClose(new Error('CDP socket closed')));
    this.ws.addEventListener('error', () => handleClose(new Error('CDP socket error')));
  }

  async open() {
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', () => rej(new Error('CDP socket failed to open')), {
        once: true,
      });
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
    return new Promise((resolve, reject) => {
      if (this.closed || this.ws.readyState >= WebSocket.CLOSING) {
        reject(new Error('CDP socket closed'));
        return;
      }
      this.pending.set(id, { resolve, reject });
      try {
        this.ws.send(JSON.stringify(payload));
      } catch (err) {
        this.pending.delete(id);
        reject(err);
      }
    });
  }

  close() {
    this.closed = true;
    try {
      this.ws.close();
    } catch {}
  }
}

async function stopChrome(proc) {
  if (!proc || proc.exitCode !== null || proc.signalCode !== null) return;
  await new Promise((res) => {
    const killTimer = setTimeout(() => {
      if (proc.exitCode === null && proc.signalCode === null) proc.kill('SIGKILL');
      res();
    }, 3000);
    killTimer.unref();
    proc.once('exit', () => {
      clearTimeout(killTimer);
      res();
    });
    proc.kill('SIGTERM');
  });
}

async function launchChrome(userDataDir) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-extensions',
    '--disable-background-networking',
    '--hide-scrollbars',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ];

  const proc = spawn(CHROME_PATH, args, { stdio: ['ignore', 'ignore', 'pipe'] });

  try {
    const wsUrl = await new Promise((resolveUrl, rejectUrl) => {
      let stderrBuf = '';
      const timer = setTimeout(() => {
        rejectUrl(
          new Error(`Timed out waiting for Chrome DevTools endpoint.\nStderr:\n${stderrBuf}`),
        );
      }, 15000);

      proc.stderr.on('data', (chunk) => {
        stderrBuf += chunk.toString('utf8');
        const match = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) {
          clearTimeout(timer);
          resolveUrl(match[1]);
        }
      });
      proc.once('error', (err) => {
        clearTimeout(timer);
        rejectUrl(err);
      });
      proc.once('exit', (code) => {
        clearTimeout(timer);
        rejectUrl(new Error(`Chrome exited prematurely with code ${code}.\nStderr:\n${stderrBuf}`));
      });
    });

    return { proc, wsUrl };
  } catch (err) {
    await stopChrome(proc);
    throw err;
  }
}

function readPngDimensions(buf) {
  const sig = buf.subarray(0, 8).toString('hex');
  if (sig !== '89504e470d0a1a0a') {
    throw new Error('Output is not a valid PNG file');
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

async function main() {
  if (!existsSync(CHROME_PATH)) {
    throw new Error(`Google Chrome not found at ${CHROME_PATH}`);
  }

  const userDataDir = mkdtempSync(join(tmpdir(), 'axion-brand-assets-'));
  let proc;
  let cdp;

  try {
    const launched = await launchChrome(userDataDir);
    proc = launched.proc;
    cdp = new CdpClient(launched.wsUrl);
    await cdp.open();

    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);

    for (const asset of ASSETS) {
      const html = buildPage(asset);
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        { width: asset.width, height: asset.height, deviceScaleFactor: 1, mobile: false },
        sessionId,
      );
      const { frameTree } = await cdp.send('Page.getFrameTree', {}, sessionId);
      await cdp.send('Page.setDocumentContent', { frameId: frameTree.frame.id, html }, sessionId);

      const fontCheck = await cdp.send(
        'Runtime.evaluate',
        {
          expression: `(async () => {
            await Promise.all([
              document.fonts.load('780 48px "Archivo Variable"'),
              document.fonts.load('400 16px "Archivo Variable"'),
              document.fonts.load('400 12px "JetBrains Mono"'),
              document.fonts.load('500 12px "JetBrains Mono"'),
              document.fonts.load('600 12px "JetBrains Mono"'),
            ]);
            await document.fonts.ready;
            window.__render();
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const archivo = document.fonts.check('780 48px "Archivo Variable"');
            const jb400 = document.fonts.check('400 12px "JetBrains Mono"');
            const jb500 = document.fonts.check('500 12px "JetBrains Mono"');
            const jb600 = document.fonts.check('600 12px "JetBrains Mono"');
            return { archivo, jb400, jb500, jb600, count: document.fonts.size };
          })()`,
          awaitPromise: true,
          returnByValue: true,
        },
        sessionId,
      );

      const status = fontCheck.result?.value;
      if (!status?.archivo || !status?.jb400 || !status?.jb500 || !status?.jb600) {
        throw new Error(`Font check failed for ${asset.out}: ${JSON.stringify(status)}`);
      }

      const shot = await cdp.send(
        'Page.captureScreenshot',
        {
          format: 'png',
          fromSurface: true,
          clip: { x: 0, y: 0, width: asset.width, height: asset.height, scale: 1 },
        },
        sessionId,
      );

      const png = Buffer.from(shot.data, 'base64');
      const dims = readPngDimensions(png);
      if (dims.width !== asset.width || dims.height !== asset.height) {
        throw new Error(
          `Dimension mismatch for ${asset.out}: expected ${asset.width}x${asset.height}, got ${dims.width}x${dims.height}`,
        );
      }

      const outPath = resolve(ROOT, asset.out);
      mkdirSync(dirname(outPath), { recursive: true });
      writeFileSync(outPath, png);
      console.log(
        `OK ${asset.out}  ${dims.width}x${dims.height}  ${(png.length / 1024).toFixed(1)} KB  (fonts: Archivo=${status.archivo}, JBMono=${status.jb400}/${status.jb600})`,
      );
    }
  } finally {
    cdp?.close();
    await stopChrome(proc);
    try {
      rmSync(userDataDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
