# Life at Axion Visual System

This document describes the reusable Night Shift visual primitives integrated into the Axion Ventures website (`axion-website`). It preserves Axion's industrial typography, engineering cobalt, Assure vermilion/orange, and static-first Cloudflare Workers architecture while giving the site a repeatable framework for character art, after-hours studio environments, and future Life at Axion episodes.

## 1. Visual Tokens (`src/styles/global.css`)

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--color-studio-lamp` | `#f5b963` | Warm tungsten lamp accent for subtle ambient glows, registration hairlines, and decorative borders on dark surfaces. |
| `--color-studio-lamp-soft` | `#f8d8a8` | High-contrast warm caption and role text over `#0b0d10` / `#181d25` dark studio surfaces. |
| `--color-studio-window` | `#132245` | Cool after-hours twilight exterior wash paired with warm interior lamp highlights. |
| `--color-studio-frame` | `#161a22` | Flat frame backdrop behind pre-rendered scenes and cropped studio portraits. |

Existing brand tokens remain authoritative:
- Display & UI font: `Archivo Variable`
- Metadata & labels: `JetBrains Mono` (`tabular-nums`)
- Engineering blue: `#1a4bff` / `#0f1f4d` / `#e6ecff`
- Assure orange: `#ff4518` / `#ff5a33` / `#2b130d` / `#fae6df`
- Obsidian-on-Orange rule: never place white or chalk text on `#ff4518` or `#ff5a33`.

## 2. Reusable Components (`src/components/studio/`)

1. **`StudioPicture.astro`**
   - Renders responsive `<picture>` markup with WebP `srcset` and JPEG fallback.
   - Applies `loading="eager"` + `fetchpriority="high"` strictly when `priority={true}` (LCP image only), and `loading="lazy"` otherwise.
   - Always declares explicit `width` and `height` attributes to prevent layout shift (`CLS = 0`).

2. **`StudioSceneFrame.astro`**
   - Flat 1px architectural frame supporting `tone: 'dark' | 'engineering' | 'assure' | 'light'`.
   - Optional caption bar (`font-mono text-[11px]`), pointer hover scale, and scroll-driven vertical depth (`parallax={true}`).

3. **`CharacterCastGrid.astro`**
   - Displays the seven canonical characters (`Ethan`, `Stallard`, `Builder`, `Editorial`, `Intel`, `Strategist`, `Ops`) in `full` (with bios and optional desk studies) or `compact` layouts.

4. **`StudioBand.astro`**
   - Reusable full-bleed Night Shift editorial storytelling band suitable for the homepage, landing pages, campaign pages, and case studies.

5. **`LifeAtAxionMediaShelf.astro`**
   - Renders the authentic location studies, clickable turnaround reference sheets, and the published episode list driven by `getPublishedEpisodes()`.
   - When no episodes are published, displays an honest in-production notice with newsletter signup instead of unfinished drafts or placeholder audio.

6. **`StudioLightboxDialog.astro`**
   - Accessible native `<dialog>` image viewer using `showModal()`, built-in `Escape` dismissal, backdrop click dismissal, and focus restoration.

7. **`PageHeader.astro` (`slot="media"`)**
   - Any secondary page can opt into a contextual Night Shift right-hand media plate by passing `slot="media"`. Pages omitting the slot render unchanged.

## 3. Character Placement Rules

- Characters support the commercial engineering narrative; they never obscure headlines, pricing, or calls to action.
- Preserve exact character designs, proportions, materials, and roles. Do not redesign the cast per page.
- Reserve Ethan for engineering delivery context (`/`, `/services`), Stallard for verification and evidence context (`/`, `/assure`, `/slopcheck`), and the wider ensemble for studio culture and editorial context (`/life-at-axion`, `/about`).
- Avoid repeating full-scene character artwork in consecutive sections or stacking characters on top of card grids.

## 4. Motion Rules (`src/styles/motion.css`)

- Animate compositor properties (`opacity`, `transform`) only.
- Wrap all spatial or ambient animations inside `@media (prefers-reduced-motion: no-preference)`.
- Gate scroll-driven parallax behind `@supports (animation-timeline: view()) and (animation-range: entry)`, declaring `animation-timeline` and `animation-range` after the `animation` shorthand.
- No heavy runtime 3D engines (Three.js/WebGL) or autoplaying background videos.

## 5. Replacing Assets from Astra's Render Pipeline

All website derivatives live under `public/images/life-at-axion/`:

- `scenes/` — Responsive focal scenes (`-640w.webp`, `-960w.webp`, `-1248w.webp` or `-1344w.webp`, plus JPEG fallback).
- `cast/` — `cast-lineup.webp` and uniform `474x540` `portrait-<id>.webp` crops.
- `locations/` — Uniform `572x316` After-Hours study plates (`workshop`, `infrastructure`, `boardroom`, and `desk-<id>`).
- `sheets/` — Optimised Contact Sheet and Model Study sheets.

To replace a reference-conditioned scene with a final 4K Astra render:
1. Export WebP derivatives at `640`, `960`, and `1344` (or `1248` / `1440`) wide plus a `1200w` JPEG fallback into `public/images/life-at-axion/scenes/`.
2. Update `src`, `srcsetWebp`, `fallbackSrc`, `width`, `height`, and `assetOrigin` for that entry in `src/data/life-at-axion.ts`.
3. Rebuild and run `npm run qa`. No layout or component changes are required.

## 6. Publishing a Completed Episode

1. Confirm final video (`webm` and `mp4`), poster image (`1280x720`), WebVTT captions (`en-AU`), and full text transcript are approved.
2. Place media files under `public/media/life-at-axion/` (or approved CDN host).
3. Add a `StudioEpisode` object with `status: 'published'` to `studioEpisodes` in `src/data/life-at-axion.ts`.
4. `LifeAtAxionMediaShelf.astro` automatically switches from the in-production panel to the accessible `<video controls>` episode shelf with captions and expandable transcripts.
